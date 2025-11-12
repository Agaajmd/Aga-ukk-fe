"use client"
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { kosListings } from '@/lib/data/kos-data'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { motion } from 'framer-motion'
import { BookingApi } from '@/lib/api'
import type { BookingItem } from '@/lib/api/types'

type Application = BookingItem

export default function ReceiptPage() {
  const params = useParams()
  const id = params.id as string
  const [application, setApplication] = useState<Application | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await BookingApi.myBookings()
        const app = (data || []).find((a: Application) => String(a.id) === String(id))
        setApplication(app || null)
      } catch {} finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) {
    return <div className="py-20 text-center">Memuat...</div>
  }

  if (!application) {
    return <div className="py-20 text-center">Aplikasi tidak ditemukan.</div>
  }

  const listing = kosListings.find(k => k.id === String(application.kosId))
  const approved = application.status === 'ACCEPT'

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-xl mx-auto py-10 space-y-6">
      <Card className="border-border/50 print:shadow-none">
        <CardHeader>
          <CardTitle>Bukti Pemesanan Kos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="flex justify-between">
            <div>
              <p className="font-semibold">Nomor Aplikasi</p>
              <p>{application.id}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">Tanggal</p>
              <p>{new Date(application.start_date).toLocaleDateString()}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-semibold">Tanggal Mulai</p>
              <p>{new Date(application.start_date).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="font-semibold">Tanggal Selesai</p>
              <p>{new Date(application.end_date).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="font-semibold">Status</p>
              <p className={`font-medium ${approved ? 'text-green-600' : 'text-yellow-600'}`}>{application.status}</p>
            </div>
            <div>
              <p className="font-semibold">Kos Id</p>
              <p>{application.kosId}</p>
            </div>
          </div>
          <div className="pt-4 border-t border-border">
            <p className="font-semibold mb-2">Detail Kos</p>
            {listing ? (
              <div className="space-y-1">
                <p>{listing.name}</p>
                <p className="text-muted-foreground">{listing.location}</p>
                <p>Harga: Rp{listing.price.toLocaleString('id-ID')} / bulan</p>
                {listing.gender && <p>Gender: {listing.gender === 'male' ? 'Putra' : listing.gender === 'female' ? 'Putri' : 'Campur'}</p>}
              </div>
            ) : (
              <p className="text-muted-foreground">Listing tidak tersedia.</p>
            )}
          </div>
          
          <div className="pt-4 border-t border-border">
            <p className="font-semibold mb-2">Catatan</p>
            <p>Kos ini telah dipesan oleh pemohon di atas. Simpan bukti ini untuk arsip Anda.</p>
            {!approved && (
              <p className="text-xs text-red-600 mt-2">Status belum disetujui. Bukti final akan tersedia setelah disetujui.</p>
            )}
          </div>
          <div className="flex gap-2 pt-4 print:hidden">
            <Button className="flex-1" onClick={() => window.print()}>Cetak / Simpan PDF</Button>
            <Button variant="outline" className="flex-1 bg-transparent" onClick={() => history.back()}>Kembali</Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}