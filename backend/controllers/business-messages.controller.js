import { BusinessMessage, BusinessSave } from '../models/business.js'
import { User } from '../services/store.js'
import { verifiedBusiness } from './business.controller.js'

export async function messages(req, res) {
  const current = req.user.sub
  const entries = await BusinessMessage.find({ $or: [{ sender: current }, { recipient: current }] })
    .sort({ createdAt: -1, _id: -1 }).limit(200).lean()
  res.json(entries)
}

export async function send(req, res) {
  const { recipient, text } = req.body ?? {}
  if (typeof recipient !== 'string' || !/^[a-f\d]{24}$/i.test(recipient) || recipient === req.user.sub ||
      typeof text !== 'string' || !text.trim() || text.length > 2000) {
    return res.status(400).json({ message: 'Select a partner and enter a message up to 2,000 characters.' })
  }
  if (!verifiedBusiness(await User.findById(recipient).select('business').lean())) {
    return res.status(404).json({ message: 'This partner is unavailable.' })
  }
  const recent = await BusinessMessage.countDocuments({ sender: req.user.sub, createdAt: { $gt: new Date(Date.now() - 60000) } })
  if (recent >= 20) return res.status(429).json({ message: 'Wait before sending another message.' })
  const message = await BusinessMessage.create({ sender: req.user.sub, recipient, text: text.trim() })
  res.status(201).json(message)
}

export async function saved(req, res) {
  const saves = await BusinessSave.find({ owner: req.user.sub }).select('partner').lean()
  res.json(saves.map(entry => String(entry.partner)))
}

export async function updateSaved(req, res) {
  const { partner, saved } = req.body ?? {}
  if (typeof partner !== 'string' || !/^[a-f\d]{24}$/i.test(partner) || typeof saved !== 'boolean' || partner === req.user.sub) {
    return res.sendStatus(400)
  }
  const key = { owner: req.user.sub, partner }
  if (saved) {
    if (!verifiedBusiness(await User.findById(partner).select('business').lean())) return res.sendStatus(404)
    await BusinessSave.init()
    await BusinessSave.updateOne(key, { $setOnInsert: key }, { upsert: true }).catch(error => {
      if (error.code !== 11000) throw error
    })
  } else {
    await BusinessSave.deleteOne(key)
  }
  res.json({ saved })
}
