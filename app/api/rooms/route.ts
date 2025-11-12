import { NextResponse } from "next/server"

type RoomStatus = 'available' | 'occupied' | 'maintenance'
interface Room {
  id: string
  listingId: string
  roomNumber: string
  price: number
  status: RoomStatus
  createdAt: string
}

const rooms: Room[] = []

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const listingId = searchParams.get('listingId')
  const data = listingId ? rooms.filter(r => r.listingId === listingId) : rooms
  return NextResponse.json({ data })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { listingId, roomNumber, price, status } = body as Partial<Room>
    if (!listingId || !roomNumber || price === undefined) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    const r: Room = {
      id: Math.random().toString(36).slice(2),
      listingId,
      roomNumber: String(roomNumber),
      price: Number(price),
      status: (['available','occupied','maintenance'] as RoomStatus[]).includes(status as RoomStatus) ? (status as RoomStatus) : 'available',
      createdAt: new Date().toISOString(),
    }
    rooms.push(r)
    return NextResponse.json({ data: r }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Invalid JSON' }, { status: 400 })
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const { id, ...updates } = body
    const idx = rooms.findIndex(r => r.id === id)
    if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const current = rooms[idx]
    rooms[idx] = {
      ...current,
      ...(updates.roomNumber !== undefined ? { roomNumber: String(updates.roomNumber) } : {}),
      ...(updates.price !== undefined ? { price: Number(updates.price) } : {}),
      ...(updates.status !== undefined ? { status: (['available','occupied','maintenance'].includes(updates.status) ? updates.status : current.status) as RoomStatus } : {}),
    }
    return NextResponse.json({ data: rooms[idx] })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Invalid JSON' }, { status: 400 })
  }
}

export async function DELETE(req: Request) {
  try {
    const body = await req.json()
    const { id } = body
    const idx = rooms.findIndex(r => r.id === id)
    if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const removed = rooms.splice(idx, 1)[0]
    return NextResponse.json({ data: removed })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Invalid JSON' }, { status: 400 })
  }
}
