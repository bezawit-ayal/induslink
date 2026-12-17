import bcrypt from 'bcryptjs'
import {
  Manufacturer, Product, Supplier, SupplierInquiry, Shed, Investment, User,
  memory, mongoReady, idString,
} from './store.js'
import {
  manufacturers as demoManufacturers,
  products as demoProducts,
  sheds as demoSheds,
  suppliers as demoSuppliers,
  investment as demoInvestment,
} from './demo-data.js'

export async function seedData() {
  if (process.env.INDUSLINK_SEED_DEMO === 'false') {
    if (!mongoReady) throw new Error('MongoDB must be available when demonstration data is disabled.')
    return
  }
  if (mongoReady) {
    let existing = await Manufacturer.find().lean()
    for (const item of demoManufacturers) {
      if (!existing.some((row) => row.slug === item.slug)) {
        await Manufacturer.create(Object.fromEntries(Object.entries(item).filter(([key]) => key !== '_id')))
      }
    }
    existing = await Manufacturer.find().lean()
    const seedMap = new Map(
      demoManufacturers.map((item) => [item._id, idString(existing.find((row) => row.slug === item.slug))]),
    )
    if (!(await Product.countDocuments())) {
      await Product.insertMany(
        demoProducts.map(({ manufacturer, ...item }) => ({
          ...item,
          manufacturer: seedMap.get(manufacturer),
          manufacturerId: seedMap.get(manufacturer),
        })),
      )
    }
    if (!(await Shed.countDocuments())) await Shed.insertMany(demoSheds.map(({ _id, ...item }) => item))
    if (!(await Investment.countDocuments())) await Investment.create(demoInvestment)
    if (!(await Supplier.countDocuments())) await Supplier.insertMany(demoSuppliers.map(({ _id, ...item }) => item))
    if (!(await User.countDocuments())) {
      const adminHash = await bcrypt.hash('Admin123!', 12)
      const manufacturerHash = await bcrypt.hash('Factory123!', 12)
      const supplierHash = await bcrypt.hash('Supplier123!', 12)
      const textile = existing.find((row) => row.slug === 'lake-tana-textile-studio') || existing[0]
      const supplier = await Supplier.findOne({ slug: 'lake-tana-agricultural-cooperative' })
      await User.create([
        { name: 'Demo Park Administrator', email: 'admin@demo.example', passwordHash: adminHash, role: 'admin' },
        {
          name: 'Demo Tenant Manager',
          email: 'manufacturer@demo.example',
          passwordHash: manufacturerHash,
          role: 'manufacturer',
          manufacturer: textile._id,
        },
        ...(supplier ? [{
          name: 'Demo Supplier Manager',
          email: 'supplier@demo.example',
          passwordHash: supplierHash,
          role: 'supplier',
          supplier: supplier._id,
        }] : []),
      ])
    }
    return
  }

  memory.manufacturers = structuredClone(demoManufacturers)
  memory.products = structuredClone(demoProducts)
  memory.sheds = structuredClone(demoSheds)
  memory.suppliers = structuredClone(demoSuppliers)
  memory.supplierInquiries = []
  memory.investment = structuredClone(demoInvestment)
  memory.rfqs = []
  memory.users = [
    {
      _id: 'demo-admin',
      name: 'Demo Park Administrator',
      email: 'admin@demo.example',
      passwordHash: await bcrypt.hash('Admin123!', 10),
      role: 'admin',
    },
    {
      _id: 'demo-user',
      name: 'Demo Tenant Manager',
      email: 'manufacturer@demo.example',
      passwordHash: await bcrypt.hash('Factory123!', 10),
      role: 'manufacturer',
      manufacturer: 'demo-manufacturer-2',
    },
    {
      _id: 'demo-supplier-user',
      name: 'Demo Supplier Manager',
      email: 'supplier@demo.example',
      passwordHash: await bcrypt.hash('Supplier123!', 10),
      role: 'supplier',
      supplier: 'demo-supplier-1',
    },
  ]
}
