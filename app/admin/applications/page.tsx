"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/enhanced-toast"
import { BookingApi } from "@/lib/api"
import type { BookingItem, BookingStatus } from "@/lib/api/types"

type Application = BookingItem

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
}

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 },
}

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<BookingItem[]>([])
  const [loading, setLoading] = useState(true)
  const toast = useToast()

  const load = async () => {
    try {
      setLoading(true)
      const { data } = await BookingApi.ownerBookings()
      setApplications(data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const setStatus = async (id: number, status: BookingStatus) => {
    try {
      await BookingApi.updateBookingStatus(id, status)
      toast.success('Berhasil', 'Status diperbarui')
      load()
    } catch (e) {
      toast.error('Gagal', 'Gagal memperbarui status')
    }
  }

  return (
    <motion.div initial="hidden" animate="show" variants={container} className="space-y-6 py-8">
      <motion.div variants={item}>
        <h1 className="text-2xl font-bold">Pengajuan Sewa</h1>
      </motion.div>
      <motion.div variants={container} className="grid grid-cols-1 gap-4">
        {(loading ? [] : applications).map((a) => (
          <motion.div key={a.id} variants={item}>
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Kos: {a.kosId}</span>
                  <Badge variant={a.status === "ACCEPT" ? "default" : a.status === "REJECT" ? "destructive" : "secondary"}>
                    {a.status}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-muted-foreground">User</div>
                    <div className="font-medium">#{a.userId}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Tanggal Mulai</div>
                    <div className="font-medium">{new Date(a.start_date).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Tanggal Selesai</div>
                    <div className="font-medium">{new Date(a.end_date).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button size="sm" variant="outline" className="bg-transparent" onClick={() => setStatus(a.id, "ACCEPT")}>Accept</Button>
                  <Button size="sm" variant="outline" className="bg-transparent" onClick={() => setStatus(a.id, "REJECT")}>Reject</Button>
                  <Button size="sm" onClick={load}>Refresh</Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
        {!loading && applications.length === 0 && <div className="text-sm text-muted-foreground">Belum ada pengajuan.</div>}
      </motion.div>
    </motion.div>
  )
}
