import mongoose from 'mongoose'

const QuestionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { 
    type: String, 
    required: true,
    enum: ['short_answer', 'paragraph', 'multiple_choice', 'checkbox', 'dropdown']
  },
  label: { type: String, required: true },
  required: { type: Boolean, default: false },
  options: [{ type: String }],
  placeholder: { type: String }
})

const FormSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  questions: { type: [QuestionSchema], default: [] },
  createdAt: { type: String, required: true },
  updatedAt: { type: String, required: true }
})


export const Form = mongoose.models.Form || mongoose.model('Form', FormSchema)
