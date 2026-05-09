import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Form } from '@/models/Form'

// get
export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB()
    const form = await Form.findOne({ id: params.id }).lean()
    
    if (!form) {
      return NextResponse.json({ error: 'form not found' }, { status: 404 })
    }
    
    // ensure questions is always an array
    if (!form.questions) form.questions = []
    
    return NextResponse.json(form)
  } catch (err) {
    console.error('GET form error:', err)
    return NextResponse.json({ error: 'failed to fetch form' }, { status: 500 })
  }
}

// put
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    await connectDB()
    
    // clean up body - remove mongoose metadata
    const cleanBody = { ...body }
    delete (cleanBody as any)._id
    delete (cleanBody as any).__v
    if (cleanBody.questions) {
      cleanBody.questions = cleanBody.questions.map((q: any) => {
        const clean = { ...q }
        delete clean._id
        delete clean.__v
        return clean
      })
    }
    
    const form = await Form.findOneAndUpdate(
      { id: params.id },
      { ...cleanBody, updatedAt: new Date().toISOString() },
      { new: true, runValidators: true }
    ).lean()
    
    if (!form) {
      return NextResponse.json({ error: 'form not found' }, { status: 404 })
    }
    
    return NextResponse.json(form)
  } catch (err) {
    console.error('PUT form error:', err)
    return NextResponse.json({ error: 'failed to update form' }, { status: 500 })
  }
}

// delte
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB()
    const form = await Form.findOneAndDelete({ id: params.id }).lean()
    
    if (!form) {
      return NextResponse.json({ error: 'form not found' }, { status: 404 })
    }
    
    return NextResponse.json({ message: 'form deleted' })
  } catch (err) {
    console.error('DELETE form error:', err)
    return NextResponse.json({ error: 'failed to delete form' }, { status: 500 })
  }
}
