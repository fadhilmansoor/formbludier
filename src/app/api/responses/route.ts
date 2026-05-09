import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Response } from '@/models/Response'

// get response 
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const formId = searchParams.get('formId')
    
    await connectDB()
    
    if (formId) {
      const responses = await Response.find({ formId }).sort({ submittedAt: -1 }).lean()
      return NextResponse.json(responses)
    }
    
    const all = await Response.find().sort({ submittedAt: -1 }).limit(100).lean()
    return NextResponse.json(all)
  } catch (err) {
    console.error('GET responses error:', err)
    return NextResponse.json({ error: 'failed to fetch responses' }, { status: 500 })
  }
}

// post submit
export async function POST(req: Request) {
  try {
    const body = await req.json()
    await connectDB()
    
    const response = await Response.create(body)
    return NextResponse.json(response, { status: 201 })
  } catch (err) {
    console.error('POST response error:', err)
    return NextResponse.json({ error: 'failed to save response' }, { status: 500 })
  }
}
