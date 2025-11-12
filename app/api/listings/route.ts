import { NextResponse } from "next/server"

interface Listing {
  id: string
  name: string
  location: string
  price: number
  description?: string
  amenities?: string[]
  createdAt: string
  gender?: 'male' | 'female' | 'mixed'
  status: 'active' | 'inactive'
}

// In-memory store (resets on server restart). For demo only.
const listings: Listing[] = []

export async function GET() {
  return NextResponse.json({ data: listings })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
  const { name, location, price, description, amenities, gender, status } = body
    if (!name || !location || price === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }
    const listing: Listing = {
      id: Math.random().toString(36).slice(2),
      name,
      location,
      price: Number(price),
      description: description || "",
      amenities: typeof amenities === "string" ? amenities.split(",").map((a: string) => a.trim()) : amenities || [],
      createdAt: new Date().toISOString(),
      gender: ['male','female','mixed'].includes(gender) ? gender : 'mixed',
      status: status === 'inactive' ? 'inactive' : 'active',
    }
    listings.push(listing)
    return NextResponse.json({ data: listing }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Invalid JSON" }, { status: 400 })
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const { id, ...updates } = body as any
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
    const idx = listings.findIndex((l) => l.id === id)
    if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 })
    const current = listings[idx]
    const next: Listing = {
      ...current,
      ...("price" in updates ? { price: Number(updates.price) } : {}),
      ...("name" in updates ? { name: updates.name } : {}),
      ...("location" in updates ? { location: updates.location } : {}),
      ...("description" in updates ? { description: updates.description } : {}),
      ...("amenities" in updates
        ? {
            amenities:
              typeof updates.amenities === "string"
                ? updates.amenities.split(",").map((a: string) => a.trim())
                : updates.amenities,
          }
        : {}),
      ...("gender" in updates ? { gender: ['male','female','mixed'].includes(updates.gender) ? updates.gender : current.gender } : {}),
      ...("status" in updates ? { status: updates.status === 'inactive' ? 'inactive' : 'active' } : {}),
    }
    listings[idx] = next
    return NextResponse.json({ data: listings[idx] })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Invalid JSON" }, { status: 400 })
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json()
    const { id } = body as any
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
    const idx = listings.findIndex((l) => l.id === id)
    if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 })
    const removed = listings.splice(idx, 1)[0]
    return NextResponse.json({ data: removed })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Invalid JSON" }, { status: 400 })
  }
}
