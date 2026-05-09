import mongoose from 'mongoose'

const ResponseSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  formId: { type: String, required: true, index: true },
  answers: { 
    type: Map, 
    of: mongoose.Schema.Types.Mixed 
  },
  submittedAt: { type: String, required: true }
})


ResponseSchema.index({ formId: 1, submittedAt: -1 })

export const Response = mongoose.models.Response || mongoose.model('Response', ResponseSchema)
