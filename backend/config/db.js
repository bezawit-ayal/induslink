import mongoose from 'mongoose'

export async function connectDatabase(uri) {
  if (!uri) return false
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
    console.log('Connected to MongoDB.')
    return true
  } catch (error) {
    console.warn(`MongoDB unavailable (${error.message}); starting with in-memory demonstration data.`)
    return false
  }
}
