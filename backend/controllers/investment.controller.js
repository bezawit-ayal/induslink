import { Investment, memory, mongoReady } from '../services/store.js'
import { investment as demoInvestment } from '../services/demo-data.js'

export async function getInvestment(_req, res) {
  if (!mongoReady) return res.json(memory.investment)
  return res.json((await Investment.findOne().lean()) || demoInvestment)
}

export async function updateInvestment(req, res) {
  const allowed = [
    'infrastructure', 'utilities', 'oneStopService', 'location', 'opportunities', 'contact',
  ]
  const patch = Object.fromEntries(
    allowed.filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]]),
  )

  if (!mongoReady) {
    memory.investment = { ...memory.investment, ...patch }
    return res.json(memory.investment)
  }

  const record = await Investment.findOneAndUpdate(
    {},
    { ...patch, updatedAt: new Date() },
    { new: true, upsert: true, runValidators: true },
  )
  return res.json(record)
}
