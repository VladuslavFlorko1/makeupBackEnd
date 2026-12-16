import { NextResponse } from 'next/server'
import { np } from '@/lib/novaPoshta'

type Settlements = { Addresses?: { Present: string; DeliveryCity?: string }[] }

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get('q')?.trim() ?? ''
  if (q.length < 2) return NextResponse.json([])

  try {
    const data = await np<Settlements>('Address', 'searchSettlements', { CityName: q, Limit: 10 })
    const list = (data[0]?.Addresses ?? [])
      .filter((a) => a.DeliveryCity)
      .map((a) => ({ ref: a.DeliveryCity as string, name: a.Present }))
    return NextResponse.json(list)
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}
