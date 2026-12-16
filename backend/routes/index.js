import { Router } from 'express'
import { authenticate, allow, asyncRoute } from '../middleware/auth.js'
import * as auth from '../controllers/auth.controller.js'
import * as manufacturers from '../controllers/manufacturers.controller.js'
import * as products from '../controllers/products.controller.js'
import * as rfqs from '../controllers/rfqs.controller.js'
import * as sheds from '../controllers/sheds.controller.js'
import * as investment from '../controllers/investment.controller.js'
import * as suppliers from '../controllers/suppliers.controller.js'
import { mongoReady } from '../services/store.js'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const materialUploadDirectory = path.join(__dirname, '..', 'uploads', 'materials')
fs.mkdirSync(materialUploadDirectory, { recursive: true })
const materialUpload = multer({
  storage: multer.diskStorage({
    destination: materialUploadDirectory,
    filename: (_req, file, callback) => {
      const safeName = file.originalname.replace(/[^a-z0-9_.-]/gi, '-').toLowerCase()
      callback(null, `${Date.now()}-${safeName}`)
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) callback(null, true)
    else callback(new Error('Only JPG, PNG and WebP images are allowed'))
  },
})

const router = Router()

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', database: mongoReady ? 'mongodb' : 'demo-memory' })
})

router.post('/auth/login', asyncRoute(auth.login))
router.get('/auth/me', authenticate, asyncRoute(auth.me))

router.get('/manufacturers', asyncRoute(manufacturers.listManufacturers))
router.get('/manufacturers/:id', asyncRoute(manufacturers.getManufacturer))
router.post('/manufacturers', authenticate, allow('admin'), asyncRoute(manufacturers.createManufacturer))
router.put('/manufacturers/:id', authenticate, allow('admin', 'manufacturer'), asyncRoute(manufacturers.updateManufacturer))
router.patch('/manufacturers/:id/verification', authenticate, allow('admin'), asyncRoute(manufacturers.setVerification))

router.get('/products', asyncRoute(products.listProducts))
router.get('/products/:id', asyncRoute(products.getProduct))
router.get('/manufacturers/:id/products', asyncRoute(products.listManufacturerProducts))
router.post('/products', authenticate, allow('admin', 'manufacturer'), asyncRoute(products.createProduct))
router.put('/products/:id', authenticate, allow('admin', 'manufacturer'), asyncRoute(products.updateProduct))
router.delete('/products/:id', authenticate, allow('admin', 'manufacturer'), asyncRoute(products.deleteProduct))

router.post('/rfqs', asyncRoute(rfqs.createRfq))
router.get('/rfqs/manufacturer', authenticate, allow('admin', 'manufacturer'), asyncRoute(rfqs.listManufacturerRfqs))
router.get('/rfqs/:id', authenticate, allow('admin', 'manufacturer'), asyncRoute(rfqs.getRfq))

router.get('/sheds', asyncRoute(sheds.listSheds))
router.get('/sheds/:id', asyncRoute(sheds.getShed))
router.post('/sheds', authenticate, allow('admin'), asyncRoute(sheds.createShed))
router.put('/sheds/:id', authenticate, allow('admin'), asyncRoute(sheds.updateShed))

router.get('/investment', asyncRoute(investment.getInvestment))
router.put('/investment', authenticate, allow('admin'), asyncRoute(investment.updateInvestment))
router.get('/suppliers', asyncRoute(suppliers.listSuppliers))
router.get('/suppliers/:id', asyncRoute(suppliers.getSupplier))
router.post('/supplier-inquiries', asyncRoute(suppliers.createSupplierInquiry))
router.get('/suppliers/me/profile', authenticate, allow('supplier'), asyncRoute(suppliers.getMySupplier))
router.put('/suppliers/me/profile', authenticate, allow('supplier'), asyncRoute(suppliers.updateMySupplier))
router.get('/supplier-inquiries', authenticate, allow('supplier', 'admin'), asyncRoute(suppliers.listSupplierInquiries))
router.get('/unsplash/search', asyncRoute(suppliers.searchUnsplash))
router.post('/suppliers/me/material-image', authenticate, allow('supplier'), materialUpload.single('image'), asyncRoute(suppliers.uploadSupplierMaterialImage))

export default router
