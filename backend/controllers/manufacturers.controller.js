import {
  all, byId, create, update, publicManufacturer, idString,
} from '../services/store.js'
import { cleanString, notFound } from '../middleware/auth.js'

export async function listManufacturers(req, res) {
  const records = await all(
    'manufacturers',
    req.query.sector ? { sector: cleanString(req.query.sector, 100) } : {},
  )
  const query = cleanString(req.query.search, 150).toLowerCase()
  return res.json(
    records
      .filter((item) => !query || `${item.name} ${item.description} ${item.sector} ${(item.productsSummary || []).join(' ')}`.toLowerCase().includes(query))
      .map(publicManufacturer),
  )
}

export async function getManufacturer(req, res) {
  const record = await byId('manufacturers', req.params.id)
  if (record) return res.json(publicManufacturer(record))

  const allRecords = await all('manufacturers')
  const bySlug = allRecords.find((item) => item.slug === req.params.id)
  return bySlug ? res.json(publicManufacturer(bySlug)) : notFound(res)
}

export async function createManufacturer(req, res) {
  const name = cleanString(req.body.name, 160)
  const sector = cleanString(req.body.sector, 100)
  if (!name || !sector) return res.status(400).json({ message: 'Company name and sector are required.' })

  const record = await create('manufacturers', {
    name,
    sector,
    description: cleanString(req.body.description),
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    verified: false,
    demo: true,
    contact: req.body.contact || {},
    productsSummary: req.body.productsSummary || [],
  })
  return res.status(201).json(publicManufacturer(record))
}

export async function updateManufacturer(req, res) {
  if (req.user.role === 'manufacturer' && req.user.manufacturer !== req.params.id) {
    return res.status(403).json({ message: 'You can only edit your own company profile.' })
  }

  const allowed = [
    'name', 'description', 'sector', 'image', 'photographs', 'logo', 'shed', 'location',
    'capacity', 'capabilities', 'productsSummary', 'standards', 'certifications', 'contact', 'slug',
  ]
  const patch = Object.fromEntries(
    allowed.filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]]),
  )
  if (req.user.role !== 'admin') delete patch.verified

  const record = await update('manufacturers', req.params.id, patch)
  return record ? res.json(publicManufacturer(record)) : notFound(res)
}

export async function setVerification(req, res) {
  if (typeof req.body.verified !== 'boolean') {
    return res.status(400).json({ message: 'Verification status must be true or false.' })
  }
  const record = await update('manufacturers', req.params.id, { verified: req.body.verified })
  return record ? res.json(publicManufacturer(record)) : notFound(res)
}

export { idString }
