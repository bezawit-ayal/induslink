import {
  User, Manufacturer, Product, Supplier, SupplierInquiry, Rfq, Shed, Investment,
} from '../models/index.js'

export const memory = {
  users: [],
  manufacturers: [],
  products: [],
  rfqs: [],
  suppliers: [],
  supplierInquiries: [],
  sheds: [],
  investment: null,
}

export let mongoReady = false

export function setMongoReady(value) {
  mongoReady = value
}

const models = {
  manufacturers: Manufacturer,
  products: Product,
  rfqs: Rfq,
  suppliers: Supplier,
  supplierInquiries: SupplierInquiry,
  sheds: Shed,
  users: User,
}

export const idString = (value) => String(value?._id ?? value?.id ?? value)

export async function all(kind, filter = {}) {
  if (mongoReady) return models[kind].find(filter).lean()
  return memory[kind].filter((item) => Object.entries(filter).every(([key, value]) => String(item[key]) === String(value)))
}

export async function byId(kind, id) {
  if (mongoReady) return models[kind].findById(id).lean()
  return memory[kind].find((item) => idString(item) === String(id)) || null
}

export async function create(kind, data) {
  if (mongoReady) return (await models[kind].create(data)).toObject()
  const record = {
    ...data,
    _id: `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  }
  memory[kind].push(record)
  return record
}

export async function update(kind, id, patch) {
  if (mongoReady) {
    return models[kind].findByIdAndUpdate(id, patch, { new: true, runValidators: true }).lean()
  }
  const record = await byId(kind, id)
  if (!record) return null
  Object.assign(record, patch, { updatedAt: new Date().toISOString() })
  return record
}

export async function remove(kind, id) {
  if (mongoReady) return models[kind].findByIdAndDelete(id).lean()
  const index = memory[kind].findIndex((item) => idString(item) === String(id))
  return index < 0 ? null : memory[kind].splice(index, 1)[0]
}

export function publicManufacturer(record) {
  if (!record) return null
  const { contact, ...publicRecord } = record
  return {
    ...publicRecord,
    contact: {
      email: contact?.email,
      phone: contact?.phone,
      representative: contact?.representative,
      website: contact?.website,
    },
  }
}

export { User, Manufacturer, Product, Supplier, SupplierInquiry, Rfq, Shed, Investment }
