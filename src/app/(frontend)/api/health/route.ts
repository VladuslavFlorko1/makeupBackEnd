import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

export const dynamic = 'force-dynamic' 

export async function GET() {
  try {
    const payload = await getPayload({ config })
    await payload.find({ collection: 'brands', limit: 1, depth: 0 })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('Health check error:', e)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
