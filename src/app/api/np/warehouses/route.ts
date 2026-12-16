import { NextResponse } from 'next/server'
import { np } from '@/lib/novaPoshta'

type Warehouse = { Ref: string; Description: string }

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams
  const city = sp.get('city')?.trim() ?? ''
  const q = sp.get('q')?.trim() ?? ''
  if (!city) return NextResponse.json([])

  try {
    const data = await np<Warehouse>('Address', 'getWarehouses', {
      CityRef: city,
      FindByString: q,
      Limit: 30,
      Page: 1,
      Language: 'UA',
    })
    return NextResponse.json(data.map((w) => ({ ref: w.Ref, name: w.Description })))
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}
