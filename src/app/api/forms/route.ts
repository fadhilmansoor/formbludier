import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Form } from '@/models/Form'

// all forms
export async function GET() {
  try {
    await connectDB()
    const forms = await Form.find().sort({ updatedAt: -1 }).lean()
    forms.forEach((f: any) => { if (!f.questions) f.questions = [] })
    return NextResponse.json(forms)
  } catch (err) {
    console.error('GET forms error:', err)
    return NextResponse.json({ error: 'failed to fetch forms' }, { status: 500 })
  }
}

// create form
export async function POST(req: Request) {
  try {
    const body = await req.json()
    await connectDB()
    
   
    const cleanBody = { ...body, questions: body.questions || [] }
    const form = await Form.create(cleanBody)
    return NextResponse.json(form, { status: 201 })
  } catch (err) {
    console.error('POST form error:', err)
    return NextResponse.json({ error: 'failed to create form' }, { status: 500 })
  }
}
