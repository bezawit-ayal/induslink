import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User, memory, mongoReady, idString } from '../services/store.js'
import { getJwtSecret, cleanString } from '../middleware/auth.js'

const safeUser = (user) => ({
  id: idString(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  business: user.business ? { ...(user.business.toObject?.() ?? user.business), reviewedBy: undefined } : null,
  manufacturer: user.manufacturer ? idString(user.manufacturer) : null,
  supplier: user.supplier ? idString(user.supplier) : null,
})

const registrationAttempts = new Map()
const registrationWindow = 15 * 60 * 1000

export async function register(req, res) {
  if (!mongoReady || !process.env.JWT_SECRET || process.env.ENABLE_PUBLIC_SIGNUP !== 'true' || process.env.INDUSLINK_SEED_DEMO !== 'false') {
    return res.status(503).json({ message: 'Account registration is currently unavailable.' })
  }
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  const password = req.body?.password
  if (!name || name.length > 150 || email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Enter your name and a valid email address.' })
  }
  if (typeof password !== 'string' || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ message: 'Use a password with at least 12 characters and at most 72 UTF-8 bytes.' })
  }

  const now = Date.now()
  for (const [address, attempt] of registrationAttempts) {
    if (attempt.until <= now) registrationAttempts.delete(address)
  }
  const address = req.ip
  const attempt = registrationAttempts.get(address) || { count: 0, until: now + registrationWindow }
  if (attempt.count >= 8 || (!registrationAttempts.has(address) && registrationAttempts.size >= 10000)) {
    return res.status(429).json({ message: 'Too many registration attempts. Try again later.' })
  }
  attempt.count += 1
  registrationAttempts.set(address, attempt)

  await User.init()
  if (await User.exists({ email })) {
    return res.status(409).json({ message: 'Unable to create an account with this email.' })
  }
  const passwordHash = await bcrypt.hash(password, 12)
  try {
    const user = await User.create({ name, email, passwordHash, role: 'buyer' })
    return res.status(201).json({ user: safeUser(user) })
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Unable to create an account with this email.' })
    throw error
  }
}

export async function login(req, res) {
  const email = cleanString(req.body.email, 200).toLowerCase()
  const password = typeof req.body.password === 'string' ? req.body.password : ''
  if (!email || !password) return res.status(400).json({ message: 'Enter your email and password.' })
  if (process.env.INDUSLINK_SEED_DEMO === 'false' && [
    'admin@demo.example', 'supplier@demo.example', 'manufacturer@demo.example',
  ].includes(email)) {
    return res.status(401).json({ message: 'Email or password is incorrect.' })
  }

  const user = mongoReady
    ? await User.findOne({ email })
    : memory.users.find((item) => item.email === email)

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' })
  }

  const token = jwt.sign(
    {
      sub: idString(user),
      role: user.role,
      manufacturer: user.manufacturer ? idString(user.manufacturer) : null,
      supplier: user.supplier ? idString(user.supplier) : null,
    },
    getJwtSecret(),
    { expiresIn: '8h' },
  )

  return res.json({ token, user: safeUser(user) })
}

export async function me(req, res) {
  const user = mongoReady
    ? await User.findById(req.user.sub).lean()
    : memory.users.find((item) => idString(item) === req.user.sub)

  return user
    ? res.json({ user: safeUser(user) })
    : res.status(401).json({ message: 'User account not found.' })
}
