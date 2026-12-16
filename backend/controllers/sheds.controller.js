import { all, byId, create, update } from '../services/store.js'
import { cleanString, notFound } from '../middleware/auth.js'

export async function listSheds(_req, res) {
  return res.json(await all('sheds'))
}

export async function getShed(req, res) {
  const record = await byId('sheds', req.params.id)
  return record ? res.json(record) : notFound(res)
}

export async function createShed(req, res) {
  if (!cleanString(req.body.code, 80)) {
    return res.status(400).json({ message: 'Shed identification is required.' })
  }
  return res.status(201).json(
    await create('sheds', {
      ...req.body,
      code: cleanString(req.body.code, 80),
      description: cleanString(req.body.description),
      demo: false,
    }),
  )
}

export async function updateShed(req, res) {
  const allowed = ['code', 'description', 'image', 'location', 'space', 'utilities', 'status', 'contact']
  const patch = Object.fromEntries(
    allowed.filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]]),
  )
  const record = await update('sheds', req.params.id, patch)
  return record ? res.json(record) : notFound(res)
}
