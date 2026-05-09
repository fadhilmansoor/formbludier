import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Response } from '@/models/Response'

// delte
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB()
    const response = await Response.findOneAndDelete({ id: params.id })
    
    if (!response) {
      return NextResponse.json({ error: 'response not found' }, { status: 404 })
    }
    
    return NextResponse.json({ message: 'response deleted' })
  } catch (err) {
    console.error('DELETE response error:', err)
    return NextResponse.json({ error: 'failed to delete response' }, { status: 500 })
  }
}
