import { NextResponse } from "next/server"

interface CommentEntry {
  id: string
  listingId: string
  userName?: string
  userEmail?: string
  content: string
  createdAt: string
  parentId?: string | null
  role?: string // optional: 'admin' or 'user' for display purposes
}

// In-memory store (resets on restart). Flat list; replies reference parentId.
const comments: CommentEntry[] = []

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const listingId = searchParams.get('listingId')
  const flat = listingId ? comments.filter(c => c.listingId === listingId) : comments
  // Nest replies under parent for convenient consumption
  const parents = flat.filter(c => !c.parentId)
  const withReplies = parents.map(p => ({
    ...p,
    replies: flat.filter(r => r.parentId === p.id).sort((a,b) => a.createdAt.localeCompare(b.createdAt)),
  }))
  return NextResponse.json({ data: withReplies })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { listingId, userName, userEmail, content, parentId, role } = body as Partial<CommentEntry>
    if (!listingId || !content) return NextResponse.json({ error: 'listingId & content required' }, { status: 400 })
    if (parentId) {
      const parentExists = comments.some(c => c.id === parentId && c.listingId === listingId)
      if (!parentExists) return NextResponse.json({ error: 'parentId not found' }, { status: 404 })
    }
    const entry: CommentEntry = {
      id: Math.random().toString(36).slice(2),
      listingId,
      userName,
      userEmail,
      content: String(content).slice(0, 500),
      createdAt: new Date().toISOString(),
      parentId: parentId || null,
      role: role || (parentId ? 'admin' : 'user'),
    }
    comments.push(entry)
    return NextResponse.json({ data: entry }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Invalid JSON' }, { status: 400 })
  }
}

// Optional future extension for editing/deleting comments (not required now)