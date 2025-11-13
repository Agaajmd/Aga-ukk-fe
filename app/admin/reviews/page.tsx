"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/enhanced-toast"
import { KosApi, ReviewApi } from "@/lib/api"
import type { KosItem, ReviewItem } from "@/lib/api/types"

interface Listing { id: number; name: string }
type CommentEntry = ReviewItem

export default function AdminReviewsPage() {
  const [listings, setListings] = useState<Listing[]>([])
  const [listingFilter, setListingFilter] = useState<number | ''>('')
  const [items, setItems] = useState<CommentEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [replyMap, setReplyMap] = useState<Record<number, string>>({})
  const toast = useToast()

  const loadListings = async () => {
    try {
      const { data } = await KosApi.listKos()
      const arr = Array.isArray(data) ? data : []
      setListings(arr as any)
    } catch {
      setListings([])
    }
  }
  const loadComments = async () => {
    setLoading(true)
    try {
      if (!listingFilter) { 
        setItems([])
        return 
      }
      const { data } = await ReviewApi.listReviews(Number(listingFilter))
      const reviews = Array.isArray(data) ? data : []
      setItems(reviews)
    } catch (error) {
      console.error('[AdminReviews] Error loading reviews:', error)
      toast.error('Gagal memuat review')
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadListings() }, [])
  useEffect(() => { loadComments() }, [listingFilter])

  const submitReply = async (parent: CommentEntry) => {
    const content = replyMap[parent.id]
    if (!content?.trim()) {
      toast.error('Balasan tidak boleh kosong')
      return
    }
    try {
      await ReviewApi.replyReview(parent.id, content)
      toast.success('Balasan berhasil dikirim')
      setReplyMap(prev => ({ ...prev, [parent.id]: '' }))
      loadComments()
    } catch (e: any) {
      console.error('[AdminReviews] Error replying:', e)
      toast.error(e?.message || 'Gagal mengirim balasan')
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Ulasan Pengguna</h1>
      </div>
      <div className="flex gap-4 items-end">
        <div className="flex-1 space-y-1">
          <label className="text-xs font-medium">Filter Listing</label>
          <select value={String(listingFilter)} onChange={(e) => setListingFilter(e.target.value ? Number(e.target.value) : '')} className="w-full h-9 rounded-md border bg-transparent px-3 text-sm">
            <option value="">Pilih Kos</option>
            {(Array.isArray(listings) ? listings : []).map(l => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </div>
        <Button variant="outline" className="bg-transparent" onClick={loadComments}>Refresh</Button>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Daftar Review</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <div className="text-sm text-muted-foreground">Memuat...</div>}
          {!loading && items.length === 0 && <div className="text-sm text-muted-foreground">Belum ada review.</div>}
          <div className="space-y-5">
            {items.map((c) => (
              <div key={c.id} className="p-4 border border-border rounded-xl">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium">User #{c.userId}</p>
                    {c.createdAt && <p className="text-xs text-muted-foreground">{new Date(c.createdAt).toLocaleString()}</p>}
                    <p className="mt-2 text-sm">{c.comment}</p>
                  </div>
                  <div className="text-xs text-muted-foreground">Kos: {c.kosId}</div>
                </div>
                {c.reply && (
                  <div className="mt-3 space-y-2">
                    <div className="ml-3 pl-3 border-l text-sm">
                      <p className="font-medium">Balasan Owner</p>
                      <p className="mt-1">{c.reply}</p>
                    </div>
                  </div>
                )}
                <div className="mt-3 flex gap-2">
                  <Input placeholder="Tulis balasan..." value={replyMap[c.id] || ''} onChange={(e) => setReplyMap(prev => ({ ...prev, [c.id]: e.target.value }))} />
                  <Button onClick={() => submitReply(c)}>Balas</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
