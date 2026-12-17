import mongoose from 'mongoose'
const { Schema } = mongoose

export const BusinessMessage = mongoose.model('BusinessMessage', new Schema({
  sender: { type: Schema.Types.ObjectId, required: true, index: true },
  recipient: { type: Schema.Types.ObjectId, required: true, index: true },
  text: { type: String, required: true, maxlength: 2000 },
}, { timestamps: true }))

export const BusinessSave = mongoose.model('BusinessSave', new Schema({
  owner: { type: Schema.Types.ObjectId, required: true },
  partner: { type: Schema.Types.ObjectId, required: true },
}, { timestamps: true }).index({ owner: 1, partner: 1 }, { unique: true }))

export const BusinessReport = mongoose.model('BusinessReport', new Schema({
  owner: { type: Schema.Types.ObjectId, required: true, index: true },
  text: { type: String, required: true, maxlength: 2000 },
}, { timestamps: true }))
