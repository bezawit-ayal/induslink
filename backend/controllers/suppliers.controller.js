import { all, byId, create, update, idString, mongoReady } from '../services/store.js'
import { cleanString, notFound } from '../middleware/auth.js'

export async function listSuppliers(req, res) {
  const records = await all('suppliers')
  const search = cleanString(req.query.search, 150).toLowerCase()
  const category = cleanString(req.query.category, 100)
  const region = cleanString(req.query.region, 100)
  const city = cleanString(req.query.city, 100)
  const supplierType = cleanString(req.query.type, 100)
  const tradersOnly = req.query.traders === 'true'
  const verified = req.query.verified
  const subdivision = cleanString(req.query.subdivision, 150)

  const filtered = records
    .filter((item) => item.publicVisible !== false)
    .filter((item) => !tradersOnly || ['local', 'international'].includes(item.tradeScope) || /\b(trader|trading|distributor|wholesaler)\b/i.test(item.supplierType || ''))
    .filter((item) => {
      if (!search) return true
      const materials = (item.materials || []).map((material) =>
        `${material.name || ''} ${material.category || ''} ${material.qualitySpecification || ''}`,
      ).join(' ')
      const categories = (item.materialCategories || []).map((category) =>
        `${category.name || ''} ${(category.subdivisions || []).map((part) => `${part.name || ''} ${part.description || ''}`).join(' ')}`,
      ).join(' ')
      return `${item.name} ${item.description || ''} ${item.supplierType || ''} ${item.region || ''} ${item.city || ''} ${materials} ${categories}`
        .toLowerCase()
        .includes(search)
    })
    .filter((item) => !category || (item.materialCategories || []).some((categoryItem) => categoryItem.name === category) || (item.materials || []).some((material) => material.category === category))
    .filter((item) => !subdivision || (item.materialCategories || []).some((categoryItem) =>
      (categoryItem.subdivisions || []).some((part) =>
        `${part.name || ''} ${part.nameAm || ''} ${part.description || ''}`.toLowerCase().includes(subdivision.toLowerCase()),
      ),
    ))
    .filter((item) => !region || item.region === region)
    .filter((item) => !city || item.city === city)
    .filter((item) => !supplierType || item.supplierType === supplierType)
    .filter((item) => {
      if (verified === 'true') return item.verified === true
      if (verified === 'false') return item.verified !== true
      return true
    })

  const sort = cleanString(req.query.sort, 30)
  if (sort === 'capacity') {
    filtered.sort((a, b) => (b.materials || []).length - (a.materials || []).length)
  } else if (sort === 'recent') {
    filtered.sort((a, b) => {
      const aDate = Math.max(...(a.materials || []).map((item) => new Date(item.lastUpdated || 0).getTime()), 0)
      const bDate = Math.max(...(b.materials || []).map((item) => new Date(item.lastUpdated || 0).getTime()), 0)
      return bDate - aDate
    })
  } else if (sort === 'location') {
    filtered.sort((a, b) => `${a.region} ${a.city}`.localeCompare(`${b.region} ${b.city}`))
  }

  res.json(filtered)
}

export async function getSupplier(req, res) {
  let record = await byId('suppliers', req.params.id)
  if (!record) {
    const records = await all('suppliers')
    record = records.find((item) => item.slug === req.params.id) || null
  }
  if (!record || record.publicVisible === false) return notFound(res)
  res.json(record)
}

export async function getMySupplier(req, res) {
  if (!req.user.supplier) return res.status(404).json({ message: 'Supplier profile is not assigned to this account.' })
  const record = await byId('suppliers', req.user.supplier)
  if (!record) return notFound(res)
  res.json(record)
}

export async function updateMySupplier(req, res) {
  if (!req.user.supplier) return res.status(403).json({ message: 'Supplier profile is not assigned to this account.' })
  const allowed = [
    'name', 'description', 'descriptionAm', 'supplierType', 'region', 'city', 'address',
    'image', 'coverImage', 'logo', 'gallery', 'yearsInOperation', 'deliveryCoverage',
    'certifications', 'contact', 'materials', 'materialCategories', 'publicVisible',
  ]
  const patch = Object.fromEntries(
    allowed.filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]]),
  )
  for (const key of ['tradeScope', 'traderProfileKind', 'country', 'tradeMarkets']) {
    if (req.body[key] === undefined) continue
    const value = cleanString(req.body[key], key === 'tradeMarkets' ? 300 : 100)
    if ((key === 'tradeScope' && !['', 'local', 'international'].includes(value))
      || (key === 'traderProfileKind' && !['', 'company', 'individual'].includes(value))) {
      return res.status(400).json({ message: 'Choose a valid trader scope and profile type.' })
    }
    patch[key] = value
  }
  const record = await update('suppliers', req.user.supplier, patch)
  return record ? res.json(record) : notFound(res)
}

async function canManageInquiries(req) {
  if (!mongoReady || !process.env.JWT_SECRET || !/^[a-f0-9]{24}$/i.test(req.user.sub || '')) return false
  const admin = await byId('users', req.user.sub)
  return admin?.role === 'admin' && admin.email !== 'admin@demo.example'
}

export async function listSupplierInquiries(req, res) {
  const admin = req.user.role === 'admin'
  if (admin && !(await canManageInquiries(req))) {
    return res.status(403).json({ message: 'A persistent administrator account is required.' })
  }
  if (!admin && !req.user.supplier) return res.json([])
  const records = await all('supplierInquiries', admin ? {} : { supplier: req.user.supplier })
  res.json(records.sort((first, second) => new Date(second.createdAt || 0) - new Date(first.createdAt || 0)))
}

export async function updateInquiryStatus(req, res) {
  if (!(await canManageInquiries(req))) {
    return res.status(403).json({ message: 'A persistent administrator account is required.' })
  }
  const { status } = req.body || {}
  if (!['new', 'responded', 'closed'].includes(status)) {
    return res.status(400).json({ message: 'Choose new, responded, or closed.' })
  }
  const record = await update('supplierInquiries', req.params.id, { status })
  return record ? res.json(record) : notFound(res)
}

export async function searchUnsplash(req, res) {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY
  if (!accessKey) return res.status(503).json({ message: 'Unsplash image search is not configured.' })

  const query = `${cleanString(req.query.query, 150)} raw material`
  const response = await fetch(`https://api.unsplash.com/search/photos?${new URLSearchParams({
    query,
    page: '1',
    per_page: '12',
    orientation: 'landscape',
  })}`, {
    headers: { Authorization: `Client-ID ${accessKey}`, 'Accept-Version': 'v1' },
  })

  if (!response.ok) return res.status(response.status).json({ message: 'Unsplash image search failed.' })
  const payload = await response.json()
  res.json({
    results: (payload.results || []).map((photo) => ({
      id: photo.id,
      url: photo.urls?.regular,
      thumbUrl: photo.urls?.small,
      alt: photo.alt_description || photo.description || query,
      attribution: {
        name: photo.user?.name || 'Unsplash',
        username: photo.user?.username,
        url: photo.links?.html,
      },
    })),
  })
}

export async function uploadSupplierMaterialImage(req, res) {
  if (!req.user.supplier) return res.status(403).json({ message: 'Supplier profile is not assigned to this account.' })
  if (!req.file) return res.status(400).json({ message: 'Select an image to upload.' })
  res.status(201).json({
    url: `/uploads/materials/${req.file.filename}`,
    imageSource: 'supplier',
  })
}

export async function createSupplierInquiry(req, res) {
  const supplier = cleanString(req.body.supplier, 100)
  const buyerName = cleanString(req.body.buyerName, 150)
  const buyerEmail = cleanString(req.body.buyerEmail, 200)
  const quantity = cleanString(req.body.quantity, 200)

  if (!supplier || !buyerName || !buyerEmail || !quantity) {
    return res.status(400).json({ message: 'Supplier, name, email and quantity are required.' })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) {
    return res.status(400).json({ message: 'Enter a valid email address.' })
  }

  const company = await byId('suppliers', supplier)
  if (!company) return res.status(400).json({ message: 'Select a listed supplier.' })

  const record = await create('supplierInquiries', {
    supplier: idString(company),
    supplierName: company.name,
    buyerName,
    buyerCompany: cleanString(req.body.buyerCompany, 200),
    buyerEmail: buyerEmail.toLowerCase(),
    buyerPhone: cleanString(req.body.buyerPhone, 60),
    material: cleanString(req.body.material, 200),
    quantity,
    message: cleanString(req.body.message, 2000),
  })

  res.status(201).json({ message: 'Your inquiry has been sent to the supplier.', id: idString(record) })
}
