import mongoose from 'mongoose'

const contactSchema = new mongoose.Schema({
  email: String,
  phone: String,
  representative: String,
  website: String,
}, { _id: false })

export const User = mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['manufacturer', 'supplier', 'admin'], required: true },
  manufacturer: { type: mongoose.Schema.Types.ObjectId, ref: 'Manufacturer', default: null },
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', default: null },
}, { timestamps: true }))

export const Manufacturer = mongoose.model('Manufacturer', new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  description: String,
  sector: String,
  image: String,
  imageSource: { type: String, enum: ['stock', 'supplier'], default: 'stock' },
  imageAttribution: {
    name: String,
    url: String,
  },
  photographs: [String],
  logo: String,
  shed: String,
  location: String,
  capacity: String,
  capabilities: [String],
  productsSummary: [String],
  standards: [String],
  certifications: [String],
  contact: contactSchema,
  verified: { type: Boolean, default: false },
  demo: { type: Boolean, default: true },
}, { timestamps: true }))

export const Product = mongoose.model('Product', new mongoose.Schema({
  manufacturer: { type: mongoose.Schema.Types.ObjectId, ref: 'Manufacturer', required: true },
  manufacturerId: String,
  name: { type: String, required: true },
  sector: String,
  category: String,
  description: String,
  image: String,
  photographs: [String],
  moq: String,
  capacity: String,
  specifications: { type: mongoose.Schema.Types.Mixed, default: {} },
  certifications: [String],
  standards: [String],
  document: String,
  demo: { type: Boolean, default: true },
}, { timestamps: true }))

export const Supplier = mongoose.model('Supplier', new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  description: String,
  descriptionAm: String,
  supplierType: String,
  region: String,
  city: String,
  address: String,
  image: String,
  coverImage: String,
  logo: String,
  gallery: [String],
  yearsInOperation: Number,
  deliveryCoverage: [String],
  certifications: [String],
  contact: contactSchema,
  materialCategories: [{
    name: String,
    nameAm: String,
    subdivisions: [{
      name: String,
      nameAm: String,
      image: String,
      description: String,
      descriptionAm: String,
      qualityGrades: [String],
      technicalSpecifications: mongoose.Schema.Types.Mixed,
      availableQuantity: String,
      unit: String,
      monthlyCapacity: String,
      availabilityStatus: { type: String, enum: ['available', 'limited', 'seasonal', 'unavailable'], default: 'available' },
      seasonalAvailability: String,
      lastUpdated: Date,
    }],
  }],
  materials: [{
    name: String,
    nameAm: String,
    category: String,
    qualitySpecification: String,
    availableQuantity: String,
    unit: String,
    monthlyCapacity: String,
    seasonalAvailability: String,
    lastUpdated: Date,
  }],
  verified: { type: Boolean, default: false },
  publicVisible: { type: Boolean, default: true },
}, { timestamps: true }))

export const SupplierInquiry = mongoose.model('SupplierInquiry', new mongoose.Schema({
  supplier: { type: String, required: true },
  supplierName: String,
  buyerName: { type: String, required: true },
  buyerCompany: String,
  buyerEmail: { type: String, required: true },
  buyerPhone: String,
  material: String,
  quantity: String,
  message: String,
  status: { type: String, enum: ['new', 'responded', 'closed'], default: 'new' },
}, { timestamps: true }))

export const Rfq = mongoose.model('Rfq', new mongoose.Schema({
  manufacturer: { type: String, required: true },
  product: String,
  productName: String,
  buyerName: { type: String, required: true },
  buyerCompany: String,
  buyerEmail: { type: String, required: true },
  buyerPhone: String,
  country: String,
  quantity: { type: String, required: true },
  specifications: String,
  destination: String,
  sample: { type: Boolean, default: false },
  requirements: String,
}, { timestamps: true }))

export const Shed = mongoose.model('Shed', new mongoose.Schema({
  code: { type: String, required: true },
  description: String,
  image: String,
  location: String,
  space: String,
  utilities: [String],
  status: { type: String, enum: ['available', 'occupied', 'under-review'], default: 'under-review' },
  contact: String,
  demo: { type: Boolean, default: true },
}, { timestamps: true }))

export const Investment = mongoose.model('Investment', new mongoose.Schema({
  infrastructure: [String],
  utilities: [String],
  oneStopService: [String],
  location: [String],
  opportunities: [String],
  contact: String,
  updatedAt: { type: Date, default: Date.now },
}))
