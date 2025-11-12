import { NextResponse } from "next/server"

interface Facility {
  id: string
  listingId: string
  name: string
  description?: string
  createdAt: string
}

const facilities: Facility[] = []

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const listingId = searchParams.get('listingId')
  const data = listingId ? facilities.filter(f => f.listingId === listingId) : facilities
  return NextResponse.json({ data })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { listingId, name, description } = body as Partial<Facility>
    if (!listingId || !name) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    const f: Facility = {
      id: Math.random().toString(36).slice(2),
      listingId,
      name: String(name),
      description: description ? String(description) : '',
      createdAt: new Date().toISOString(),
    }
    facilities.push(f)
    return NextResponse.json({ data: f }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Invalid JSON' }, { status: 400 })
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const { id, ...updates } = body
    const idx = facilities.findIndex(f => f.id === id)
    if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const current = facilities[idx]
    facilities[idx] = {
      ...current,
      ...(updates.name !== undefined ? { name: String(updates.name) } : {}),
      ...(updates.description !== undefined ? { description: String(updates.description) } : {}),
    }
    return NextResponse.json({ data: facilities[idx] })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Invalid JSON' }, { status: 400 })
  }
}

export async function DELETE(req: Request) {
  try {
    const body = await req.json()
    const { id } = body
    const idx = facilities.findIndex(f => f.id === id)
    if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const removed = facilities.splice(idx, 1)[0]
    return NextResponse.json({ data: removed })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Invalid JSON' }, { status: 400 })
  }
}
