import {
  all, byId, create, update, remove, idString,
} from '../services/store.js'
import { cleanString, notFound } from '../middleware/auth.js'

export async function listProducts(req, res) {
  let records = await all(
    'products',
    req.query.sector ? { sector: cleanString(req.query.sector, 100) } : {},
  )
  if (req.query.manufacturer) {
    records = records.filter(
      (row) => idString(row.manufacturerId || row.manufacturer) === String(req.query.manufacturer),
    )
  }
  const query = cleanString(req.query.search, 150).toLowerCase()
  return res.json(
    records.filter(
      (item) => !query || `${item.name} ${item.category} ${item.description} ${item.sector}`.toLowerCase().includes(query),
    ),
  )
}

export async function getProduct(req, res) {
  const record = await byId('products', req.params.id)
  return record ? res.json(record) : notFound(res)
}

export async function listManufacturerProducts(req, res) {
  const records = await all('products')
  return res.json(
    records.filter((item) => idString(item.manufacturerId || item.manufacturer) === req.params.id),
  )
}

export async function createProduct(req, res) {
  const name = cleanString(req.body.name, 160)
  const manufacturer = cleanString(req.body.manufacturer, 100)
  const sector = cleanString(req.body.sector, 100)
  if (!name || !manufacturer || !sector) {
    return res.status(400).json({ message: 'Product name, company and sector are required.' })
  }
  if (req.user.role === 'manufacturer' && req.user.manufacturer !== manufacturer) {
    return res.status(403).json({ message: 'You can only add products for your own company.' })
  }

  const record = await create('products', {
    ...req.body,
    name,
    description: cleanString(req.body.description),
    manufacturer,
    manufacturerId: manufacturer,
    demo: false,
  })
  return res.status(201).json(record)
}

export async function updateProduct(req, res) {
  const current = await byId('products', req.params.id)
  if (!current) return notFound(res)
  if (
    req.user.role === 'manufacturer'
    && idString(current.manufacturerId || current.manufacturer) !== req.user.manufacturer
  ) {
    return res.status(403).json({ message: 'You can only edit your own company products.' })
  }

  const allowed = [
    'name', 'description', 'sector', 'category', 'image', 'photographs', 'moq',
    'capacity', 'specifications', 'certifications', 'standards', 'document',
  ]
  const patch = Object.fromEntries(
    allowed.filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]]),
  )
  return res.json(await update('products', req.params.id, patch))
}

export async function deleteProduct(req, res) {
  const current = await byId('products', req.params.id)
  if (!current) return notFound(res)
  if (
    req.user.role === 'manufacturer'
    && idString(current.manufacturerId || current.manufacturer) !== req.user.manufacturer
  ) {
    return res.status(403).json({ message: 'You can only remove your own company products.' })
  }
  await remove('products', req.params.id)
  return res.status(204).end()
}
