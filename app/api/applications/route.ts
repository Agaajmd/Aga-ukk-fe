import { NextResponse } from "next/server"

export type ApplicationStatus = "pending" | "approved" | "rejected"

interface Application {
  id: string
  listingId: string
  name?: string
  email?: string
  phone?: string
  message?: string
  status: ApplicationStatus
  createdAt: string
}

const applications: Application[] = []

export async function GET() {
  return NextResponse.json({ data: applications })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { listingId, name, email, phone, message } = body
    if (!listingId) return NextResponse.json({ error: "listingId required" }, { status: 400 })
    const app: Application = {
      id: Math.random().toString(36).slice(2),
      listingId,
      name,
      email,
      phone,
      message,
      status: "pending",
      createdAt: new Date().toISOString(),
    }
    applications.push(app)
    return NextResponse.json({ data: app }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Invalid JSON" }, { status: 400 })
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const { id, status } = body as { id: string; status: ApplicationStatus }
    const app = applications.find((a) => a.id === id)
    if (!app) return NextResponse.json({ error: "Not found" }, { status: 404 })
    if (!status || !["pending", "approved", "rejected"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 })
    }
    app.status = status
    return NextResponse.json({ data: app })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Invalid JSON" }, { status: 400 })
  }
}
