import bcrypt from 'bcryptjs'
import { BusinessReport } from '../models/business.js'
import { User, mongoReady } from '../services/store.js'

const kinds = ['manufacturer', 'supplier', 'local-trader', 'international-buyer']
const fields = { company: 150, country: 80, city: 100, license: 100, specialty: 180, description: 1500, photo: 500 }
const publicFields = ['company', 'country', 'city', 'specialty', 'description', 'photo']
const attempts = new Map()
const windowMs = 15 * 60 * 1000

function rateLimit(key, limit) {
  const now = Date.now()
  for (const [value, attempt] of attempts) if (attempt.until <= now) attempts.delete(value)
  const current = attempts.get(key) || { count: 0, until: now + windowMs }
  if (current.count >= limit || (!attempts.has(key) && attempts.size >= 10000)) return false
  current.count += 1
  attempts.set(key, current)
  return true
}

function profileFrom(body, keys) {
  const profile = Object.fromEntries(keys.map(key => {
    const value = typeof body?.[key] === 'string' ? body[key].trim() : ''
    return [key, value.slice(0, fields[key])]
  }))
  if (profile.photo && !/^https:\/\/[^\s]+$/i.test(profile.photo)) return null
  return profile
}

function verificationEnabled() {
  return mongoReady && process.env.JWT_SECRET && process.env.ENABLE_PUBLIC_SIGNUP === 'true' &&
    process.env.INDUSLINK_SEED_DEMO === 'false' && process.env.TWILIO_VERIFY_SERVICE_SID &&
    process.env.TWILIO_API_KEY && process.env.TWILIO_API_SECRET
}

export function verifiedBusiness(user) {
  return Boolean(user?.business?.status === 'verified' && new Date(user.business.verifiedUntil).getTime() > Date.now())
}

async function verifyRequest(endpoint, fields) {
  const { TWILIO_VERIFY_SERVICE_SID: service, TWILIO_API_KEY: key, TWILIO_API_SECRET: secret } = process.env
  return fetch('https://verify.twilio.com/v2/Services/' + encodeURIComponent(service) + '/' + endpoint, {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(key + ':' + secret).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(fields),
    signal: AbortSignal.timeout(12000),
  }).catch(() => null)
}

export async function signup(req, res) {
  if (!verificationEnabled()) return res.status(503).json({ message: 'Phone registration is awaiting SMS service setup.' })
  const { kind, name, email, password, phone, code } = req.body ?? {}
  const fullName = typeof name === 'string' ? name.trim() : ''
  const address = typeof email === 'string' ? email.trim().toLowerCase() : ''
  const business = profileFrom(req.body, Object.keys(fields))
  if (!kinds.includes(kind) || !fullName || fullName.length > 150 || address.length > 200 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || typeof password !== 'string' ||
      password.length < 12 || Buffer.byteLength(password, 'utf8') > 72 ||
      typeof phone !== 'string' || !/^\+[1-9]\d{7,14}$/.test(phone) ||
      !business?.company || !business.country || !business.city || !business.license || !business.specialty) {
    return res.status(400).json({ message: 'Complete the required business fields. Use an international phone number and a password of at least 12 characters.' })
  }
  const action = req.path.endsWith('/confirm') ? 'confirm' : 'send'
  if (!rateLimit(action + ':ip:' + req.ip, action === 'send' ? 15 : 35) ||
      !rateLimit(action + ':phone:' + phone, action === 'send' ? 3 : 8)) {
    return res.status(429).json({ message: 'Too many requests. Wait 15 minutes and try again.' })
  }
  await User.init()
  const existing = await User.findOne({ email: address }).select('business passwordHash role')
  if (existing && (existing.business?.kind || existing.role === 'admin' || !(await bcrypt.compare(password, existing.passwordHash)))) {
    return res.status(409).json({ message: 'Unable to use this email. Try signing in with your existing credentials.' })
  }
  if (await User.exists({ 'business.phone': phone })) {
    return res.status(409).json({ message: 'This phone number is already linked to an account.' })
  }
  if (action === 'send') {
    const sent = await verifyRequest('Verifications', { To: phone, Channel: 'sms' })
    if (!sent?.ok) return res.status(502).json({ message: 'Could not send a verification code to this number.' })
    return res.json({ sent: true })
  }
  if (typeof code !== 'string' || !/^\d{4,10}$/.test(code)) {
    return res.status(400).json({ message: 'Enter the numeric code from your SMS.' })
  }
  const checked = await verifyRequest('VerificationCheck', { To: phone, Code: code })
  if (!checked || checked.status >= 500) return res.status(502).json({ message: 'The SMS service is unavailable. Try again.' })
  if (!checked.ok || (await checked.json().catch(() => null))?.status !== 'approved') {
    return res.status(400).json({ message: 'The code is invalid or expired. Try again or request a new code.' })
  }
  try {
    const application = { ...business, kind, phone, phoneVerifiedAt: new Date(), status: 'pending' }
    if (existing) {
      const result = await User.updateOne({ _id: existing._id, 'business.kind': { $exists: false }, passwordHash: existing.passwordHash },
        { $set: { business: application } })
      if (!result.modifiedCount) return res.status(409).json({ message: 'This application has already changed. Try signing in.' })
    } else {
      await User.create({ name: fullName, email: address, passwordHash: await bcrypt.hash(password, 12), role: 'buyer', business: application })
    }
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account already uses these credentials.' })
    throw error
  }
  return res.status(201).json({ created: true })
}

export async function editProfile(req, res) {
  if (!mongoReady) return res.sendStatus(503)
  const current = await User.findOne({ _id: req.user.sub, 'business.kind': { $in: kinds } }).select('business').lean()
  if (!current) return res.sendStatus(404)
  const keys = Object.keys(fields)
  const updates = profileFrom(req.body, keys)
  if (!updates || ['company', 'country', 'city', 'license', 'specialty'].some(key => !updates[key])) {
    return res.status(400).json({ message: 'Complete the required business details and use an HTTPS photo URL.' })
  }
  const legalDetailsChanged = ['company', 'country', 'city', 'license', 'specialty']
    .some(key => updates[key] !== current.business[key])
  const verificationReset = legalDetailsChanged || current.business.status === 'rejected' || !verifiedBusiness(current)
  const changes = Object.fromEntries(Object.entries(updates).map(([key, value]) => ['business.' + key, value]))
  if (verificationReset) {
    Object.assign(changes, { 'business.status': 'pending', 'business.verifiedUntil': null, 'business.note': '' })
  }
  const user = await User.findOneAndUpdate({ _id: req.user.sub, 'business.status': current.business.status,
    'business.reviewedAt': current.business.reviewedAt ?? null }, { $set: changes }, { new: true })
  if (!user) return res.status(409).json({ message: 'The review changed while you were editing. Refresh and try again.' })
  return user ? res.json({ business: user.business }) : res.sendStatus(404)
}

export async function requireAdmin(req, res, next) {
  if (!mongoReady || !process.env.JWT_SECRET) return res.sendStatus(503)
  if (!await User.exists({ _id: req.user.sub, role: 'admin' })) return res.sendStatus(403)
  next()
}

export async function reviewQueue(req, res) {
  if (!mongoReady || !process.env.JWT_SECRET) return res.sendStatus(503)
  const users = await User.find({ 'business.kind': { $in: kinds } })
    .select('name email business updatedAt').sort({ updatedAt: -1 }).lean()
  res.json(users)
}

export async function review(req, res) {
  if (!mongoReady || !process.env.JWT_SECRET) return res.sendStatus(503)
  const { status, expires, note, version } = req.body ?? {}
  const until = new Date(expires)
  const lastUpdated = new Date(version)
  if (!/^[a-f\d]{24}$/i.test(req.params.id) || !['verified', 'pending', 'rejected'].includes(status) ||
      !Number.isFinite(lastUpdated.getTime()) || (status === 'verified' && !(until.getTime() > Date.now()))) {
    return res.status(400).json({ message: 'Select a valid decision and enter a future expiry date for approval.' })
  }
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, updatedAt: lastUpdated, 'business.kind': { $in: kinds }, 'business.phoneVerifiedAt': { $type: 'date' } },
    { $set: {
      'business.status': status,
      'business.verifiedUntil': status === 'verified' ? until : null,
      'business.reviewedAt': new Date(),
      'business.reviewedBy': req.user.sub,
      'business.note': typeof note === 'string' ? note.trim().slice(0, 500) : '',
    } },
  )
  return user ? res.json({ updated: true }) : res.status(409).json({ message: 'This application changed. Refresh the queue before deciding.' })
}

export async function requireApproved(req, res, next) {
  if (!mongoReady || !process.env.JWT_SECRET) return res.sendStatus(503)
  const user = await User.findById(req.user.sub).select('business role').lean()
  if (!user || (!verifiedBusiness(user) && user.role !== 'admin')) {
    return res.status(403).json({ message: 'An approved IndusLink business is required.' })
  }
  next()
}

export async function partners(req, res) {
  const users = await User.find({
    _id: { $ne: req.user.sub }, 'business.status': 'verified', 'business.verifiedUntil': { $gt: new Date() },
  }).select(publicFields.map(field => 'business.' + field).join(' ') + ' business.kind').limit(200).lean()
  res.json(users.map(user => ({ id: String(user._id), ...user.business })))
}

export async function changePassword(req, res) {
  if (!mongoReady || !process.env.JWT_SECRET) return res.sendStatus(503)
  const { password, newPassword } = req.body ?? {}
  if (typeof password !== 'string' || !password || Buffer.byteLength(password) > 72 ||
      typeof newPassword !== 'string' || newPassword.length < 12 || Buffer.byteLength(newPassword) > 72) {
    return res.status(400).json({ message: 'Use a new password of at least 12 characters and at most 72 UTF-8 bytes.' })
  }
  if (!rateLimit('password:' + req.user.sub, 8)) return res.sendStatus(429)
  const user = await User.findById(req.user.sub).select('passwordHash')
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(400).json({ message: 'The current password is incorrect.' })
  }
  const changed = await User.updateOne({ _id: user._id, passwordHash: user.passwordHash },
    { $set: { passwordHash: await bcrypt.hash(newPassword, 12) } })
  if (!changed.modifiedCount) return res.status(409).json({ message: 'Your password has already changed. Try again.' })
  res.json({ updated: true })
}

export async function reportProblem(req, res) {
  if (!mongoReady || !process.env.JWT_SECRET) return res.sendStatus(503)
  const { text } = req.body ?? {}
  if (typeof text !== 'string' || !text.trim() || text.length > 2000) return res.sendStatus(400)
  if (!rateLimit('report:' + req.user.sub, 5)) return res.sendStatus(429)
  const user = await User.exists({ _id: req.user.sub })
  if (!user) return res.sendStatus(401)
  await BusinessReport.create({ owner: req.user.sub, text: text.trim() })
  res.status(201).json({ sent: true })
}

export async function listReports(req, res) {
  if (!mongoReady || !process.env.JWT_SECRET) return res.sendStatus(503)
  const reports = await BusinessReport.find().sort({ createdAt: -1 }).limit(100).lean()
  res.json(reports)
}
