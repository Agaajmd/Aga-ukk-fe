"use client"

import { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BookingApi } from "@/lib/api"
import type { BookingItem } from "@/lib/api/types"

type Application = BookingItem

export default function AdminTransactionsPage() {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [month, setMonth] = useState<string>(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`
  }) // yyyy-MM format

  const load = async () => {
    try {
      setLoading(true)
      if (!month) { setApps([]); return }
      const [y, m] = month.split('-')
      const { data } = await BookingApi.bookingHistoryByMonth(m, y)
      setApps(data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => apps, [apps])

  const groups = useMemo(() => {
    const map: Record<string, Application[]> = {}
    for (const a of filtered) {
      const d = new Date(a.start_date)
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
      map[key] ||= []
      map[key].push(a)
    }
    const entries = Object.entries(map).sort((a,b) => a[0] < b[0] ? 1 : -1)
    return entries
  }, [filtered])

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Histori Transaksi</h1>
        <div className="flex items-center gap-3">
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="h-9 rounded-md border bg-transparent px-3 text-sm" />
          <Button variant="outline" className="bg-transparent" onClick={load}>Refresh</Button>
        </div>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Ringkasan</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Summary label="Total" value={filtered.length} />
          <Summary label="Accepted" value={filtered.filter(a => a.status === 'ACCEPT').length} />
          <Summary label="Rejected" value={filtered.filter(a => a.status === 'REJECT').length} />
          <Summary label="Pending" value={filtered.filter(a => a.status === 'PENDING').length} />
        </CardContent>
      </Card>

      {loading && <div className="text-sm text-muted-foreground">Memuat...</div>}
      {!loading && groups.length === 0 && <div className="text-sm text-muted-foreground">Tidak ada transaksi.</div>}

      <div className="space-y-6">
        {groups.map(([date, list]) => (
          <Card key={date} className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{new Date(date).toLocaleDateString()}</span>
                <span className="text-sm text-muted-foreground">{list.length} transaksi</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {list.map(a => (
                <div key={a.id} className="p-3 border border-border rounded-xl flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium">User #{a.userId}</p>
                    <p className="text-xs text-muted-foreground">Kos: {a.kosId}</p>
                    <p className="text-xs">{new Date(a.start_date).toLocaleDateString()} → {new Date(a.end_date).toLocaleDateString()}</p>
                  </div>
                  <Badge variant={a.status === 'ACCEPT' ? 'default' : a.status === 'REJECT' ? 'destructive' : 'secondary'}>{a.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </motion.div>
  )
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <div className="p-4 border border-border rounded-xl">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  )
}
