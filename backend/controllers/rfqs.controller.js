import { all, byId, create, idString } from '../services/store.js'
import { cleanString, notFound } from '../middleware/auth.js'

export async function createRfq(req, res) {
  const { manufacturer, buyerName, buyerEmail, quantity } = req.body
  if (![manufacturer, buyerName, buyerEmail, quantity].every((value) => cleanString(value, 250))) {
    return res.status(400).json({ message: 'Company, buyer name, business email and quantity are required.' })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) {
    return res.status(400).json({ message: 'Enter a valid business email address.' })
  }

  const company = await byId('manufacturers', cleanString(manufacturer, 100))
  if (!company) return res.status(400).json({ message: 'Select a listed manufacturer.' })

  let productName = cleanString(req.body.productName, 200)
  const productId = cleanString(req.body.product, 200)
  if (productId && !productName) {
    const product = await byId('products', productId)
    productName = product?.name || productId
  }

  const record = await create('rfqs', {
    manufacturer: idString(company),
    product: productId,
    productName,
    buyerName: cleanString(buyerName, 150),
    buyerCompany: cleanString(req.body.buyerCompany, 200),
    buyerEmail: cleanString(buyerEmail, 200).toLowerCase(),
    buyerPhone: cleanString(req.body.buyerPhone, 60),
    country: cleanString(req.body.country, 100),
    quantity: cleanString(quantity, 200),
    specifications: cleanString(req.body.specifications),
    destination: cleanString(req.body.destination, 200),
    sample: Boolean(req.body.sample),
    requirements: cleanString(req.body.requirements),
  })

  return res.status(201).json({
    message: 'Your quotation request has been sent to the manufacturer.',
    id: idString(record),
  })
}

export async function listManufacturerRfqs(req, res) {
  const records = await all('rfqs')
  return res.json(
    records.filter(
      (row) => req.user.role === 'admin' || idString(row.manufacturer) === req.user.manufacturer,
    ),
  )
}

export async function getRfq(req, res) {
  const record = await byId('rfqs', req.params.id)
  if (!record) return notFound(res)
  if (req.user.role === 'manufacturer' && idString(record.manufacturer) !== req.user.manufacturer) {
    return res.status(403).json({ message: 'You cannot access another company’s enquiry.' })
  }
  return res.json(record)
}
