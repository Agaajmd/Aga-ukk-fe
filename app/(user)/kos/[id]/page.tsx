"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/enhanced-toast"
import { useParams } from "next/navigation"
import { KosApi } from "@/lib/api"
import {
  MapPin,
  Phone,
  Mail,
  Home,
  Wifi,
  Wind,
  Utensils,
  ParkingCircle,
  Shield,
  ChevronRight,
  Heart,
  FileText,
  ArrowLeft,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ReviewApi, BookingApi } from "@/lib/api"
 
import { useAuth } from "@/lib/context/auth-context"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { KosItem, KosImage, FacilityItem } from "@/lib/api/types"

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

import type { ReviewItem } from "@/lib/api/types"

interface CommentEntry extends ReviewItem {}

function Comments({ listingId, userEmail, userName }: { listingId: string; userEmail?: string; userName?: string }) {
  const [comments, setComments] = useState<CommentEntry[]>([])
  const [text, setText] = useState("")
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  const load = async () => {
    try {
      const { data } = await ReviewApi.listReviews(Number(listingId))
      setComments(data || [])
    } catch {}
  }

  useEffect(() => {
    load()
  }, [listingId])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    try {
      setLoading(true)
      await ReviewApi.addReview(Number(listingId), text)
      toast.success('Berhasil', 'Komentar ditambahkan')
      setText('')
      load()
    } catch (err: any) {
      toast.error('Gagal', err.message || 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle>Komentar Penghuni / Pengguna</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {comments.length === 0 && <div className="text-sm text-muted-foreground">Belum ada komentar.</div>}
        <div className="space-y-3">
          {comments.map(c => (
            <div key={c.id} className="p-3 rounded-lg bg-muted/50">
              <p className="text-sm leading-relaxed">{c.comment}</p>
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <span>User #{c.userId}</span>
                {c.createdAt && <span>{new Date(c.createdAt).toLocaleString()}</span>}
              </div>
              {c.reply && (
                <div className="mt-2 ml-3 pl-3 border-l text-xs">
                  <p className="font-medium">Balasan Owner</p>
                  <p className="mt-1">{c.reply}</p>
                </div>
              )}
            </div>
          ))}
        </div>
        {userEmail ? (
          <form onSubmit={submit} className="space-y-2 pt-2">
            <Textarea
              placeholder="Tulis komentar Anda tentang kos ini..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
            />
            <Button type="submit" disabled={loading || !text.trim()} className="w-full">
              {loading ? 'Mengirim...' : 'Kirim Komentar'}
            </Button>
          </form>
        ) : (
          <div className="text-xs text-muted-foreground">Login untuk menulis komentar.</div>
        )}
      </CardContent>
    </Card>
  )
}

export default function KosDetailPage() {
  const params = useParams()
  const id = params?.id as string
  const [kos, setKos] = useState<KosItem | null>(null)
  const [images, setImages] = useState<KosImage[]>([])
  const [facilities, setFacilities] = useState<FacilityItem[]>([])
  const [loadingKos, setLoadingKos] = useState(true)
  const [isSaved, setIsSaved] = useState(false)
  const toast = useToast()
  const { user } = useAuth()
  const [applyOpen, setApplyOpen] = useState(false)
  const [applyLoading, setApplyLoading] = useState(false)
  const [applyData, setApplyData] = useState({ start_date: "", end_date: "" })

  useEffect(() => {
    const loadAll = async () => {
      try {
        setLoadingKos(true)
        const [{ data: k }, { data: imgs }, { data: facs }] = await Promise.all([
          KosApi.getKos(Number(id)),
          KosApi.listKosImages(Number(id)),
          KosApi.listFacilities(Number(id)),
        ])
        setKos(k || null)
        // Prefer images from getKos if included; otherwise use listKosImages
        const base = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'
        const toUrl = (u?: string) => (u && !u.startsWith('http') ? `${base}${u}` : (u || ''))
        const included = (k as any)?.images as KosImage[] | undefined
        const finalImgs = (included && included.length > 0 ? included : (imgs || [])).map((im) => ({ ...im, file: toUrl(im.file) }))
        setImages(finalImgs)
        setFacilities(facs || [])
      } finally {
        setLoadingKos(false)
      }
    }
    if (id) loadAll()
  }, [id])

  if (loadingKos) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-8 text-center">
        <h1 className="text-xl font-semibold">Memuat detail kos...</h1>
      </motion.div>
    )
  }

  if (!kos) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-8 text-center">
        <h1 className="text-2xl font-bold">Kos tidak ditemukan</h1>
        <Link href="/">
          <Button className="mt-4">Kembali ke Home</Button>
        </Link>
      </motion.div>
    )
  }

  const handleSave = () => {
    setIsSaved((prev) => !prev)
    toast.success('Berhasil', !isSaved ? "Ditambahkan ke tersimpan" : "Dihapus dari tersimpan")
    // Optional: persist to auth context savedKos when logged in
    try {
      const { updateUser } = require("@/lib/context/auth-context")
    } catch {}
  }

  const handleContact = () => {
    toast.success('Terkirim', 'Pesan terkirim ke pemilik kos!')
  }

  

  return (
    <motion.div initial="hidden" animate="show" variants={container} className="space-y-8 py-8">
      {/* Back Button */}
      <motion.div variants={item}>
        <Link href="/search">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft size={18} />
            Kembali
          </Button>
        </Link>
      </motion.div>

      {/* Gallery */}
      <motion.div variants={item}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-lg overflow-hidden">
          <div className="md:col-span-2 aspect-video md:aspect-auto md:h-96">
            <img src={images[0]?.file ? images[0].file : "/placeholder.svg"} alt={kos.name} className="w-full h-full object-cover" />
          </div>
          <div className="hidden md:grid grid-cols-2 gap-4">
            {images.slice(1, 5).map((img, index) => (
              <img key={img.id || index} src={img.file || "/placeholder.svg"} alt={`Gallery ${index + 2}`} className="w-full aspect-square object-cover rounded-lg" />
            ))}
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <motion.div variants={container} className="lg:col-span-2 space-y-8">
          {/* Header Info */}
          <motion.div variants={item}>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold">{kos.name}</h1>
                <p className="text-muted-foreground flex items-center gap-1 mt-2">
                  <MapPin size={16} />
                  {kos.address}
                </p>
                {kos.gender && (
                  <p className="mt-2 text-xs inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">
                    Gender: {kos.gender === 'MALE' ? 'Putra' : kos.gender === 'FEMALE' ? 'Putri' : 'Campur'}
                  </p>
                )}
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-primary">Rp{(kos.price_per_month || 0).toLocaleString("id-ID")}</div>
                <p className="text-sm text-muted-foreground">per bulan</p>
              </div>
            </div>
          </motion.div>

          {/* Description */}
          <motion.div variants={item}>
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Tentang Kos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground leading-relaxed">Alamat: {kos.address}</p>
                <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-border">
                  <div>
                    <p className="text-sm text-muted-foreground">Ukuran Kamar</p>
                    <p className="font-semibold">-</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Tipe</p>
                    <p className="font-semibold">-</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Facilities */}
          <motion.div variants={item}>
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Fasilitas</CardTitle>
              </CardHeader>
              <CardContent>
                {facilities.length === 0 && (
                  <div className="text-sm text-muted-foreground">Belum ada fasilitas.</div>
                )}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {facilities.map((f) => (
                    <div key={f.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                      {f.facility === "WiFi" && <Wifi size={18} className="text-primary" />}
                      {f.facility === "AC" && <Wind size={18} className="text-primary" />}
                      {f.facility === "Dapur" && <Utensils size={18} className="text-primary" />}
                      {f.facility === "Parkir" && <ParkingCircle size={18} className="text-primary" />}
                      {f.facility?.includes("Keamanan") && <Shield size={18} className="text-primary" />}
                      {!["WiFi", "AC", "Dapur", "Parkir"].some((a) => f.facility.includes(a)) &&
                        !f.facility.includes("Keamanan") && <Home size={18} className="text-primary" />}
                      <span className="text-sm">{f.facility}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Reviews */}
          <motion.div variants={item}>
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Rating & Review</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-6">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-primary">5.0</div>
                    <p className="text-sm text-muted-foreground">dummy rating</p>
                  </div>
                  <div className="flex-1 space-y-2">
                    {[5, 4, 3, 2, 1].map((star) => (
                      <div key={star} className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground w-8">{star}★</span>
                        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary"
                            style={{
                              width: `${Math.random() * 80 + 20}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Sidebar */}
        <motion.div variants={container} className="lg:col-span-1 space-y-6">
          {/* CTA Buttons */}
          <motion.div variants={item} className="space-y-3">
            <Button size="lg" className="w-full gap-2" onClick={handleContact}>
              <Phone size={18} />
              Hubungi Pemilik
            </Button>
            <Button size="lg" variant="outline" className="w-full gap-2 bg-transparent" onClick={handleSave}>
              <Heart size={18} fill={isSaved ? "currentColor" : "none"} className={isSaved ? "text-red-500" : ""} />
              {isSaved ? "Tersimpan" : "Simpan"}
            </Button>
            {user ? (
              <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" variant="outline" className="w-full gap-2 bg-transparent">
                    <FileText size={18} />
                    Ajukan Sewa
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-2xl">
                  <DialogHeader>
                    <DialogTitle>Ajukan Sewa</DialogTitle>
                  </DialogHeader>
                  <form
                    className="space-y-3"
                    onSubmit={async (e) => {
                      e.preventDefault()
                      try {
                        setApplyLoading(true)
                        if (!applyData.start_date || !applyData.end_date) throw new Error("Tanggal mulai dan selesai wajib diisi")
                        await BookingApi.createBooking(Number(id), applyData.start_date, applyData.end_date)
                        toast.success('Berhasil', "Pengajuan sewa berhasil dikirim")
                        setApplyOpen(false)
                        setApplyData({ start_date: "", end_date: "" })
                      } catch (err: any) {
                        toast.error('Gagal', err.message || "Terjadi kesalahan")
                      } finally {
                        setApplyLoading(false)
                      }
                    }}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs mb-1">Tanggal Mulai</label>
                        <Input type="date" value={applyData.start_date} onChange={(e) => setApplyData({ ...applyData, start_date: e.target.value })} required />
                      </div>
                      <div>
                        <label className="block text-xs mb-1">Tanggal Selesai</label>
                        <Input type="date" value={applyData.end_date} onChange={(e) => setApplyData({ ...applyData, end_date: e.target.value })} required />
                      </div>
                    </div>
                    <Button type="submit" className="w-full" disabled={applyLoading}>{applyLoading ? "Mengirim..." : "Kirim Aplikasi"}</Button>
                  </form>
                </DialogContent>
              </Dialog>
            ) : (
              <Button
                size="lg"
                variant="outline"
                className="w-full gap-2 bg-transparent"
                onClick={() => (window.location.href = `/login?redirect=/kos/${id}`)}
              >
                <FileText size={18} />
                Ajukan Sewa
              </Button>
            )}
          </motion.div>

          {/* Owner Info */}
          <motion.div variants={item}>
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">Pemilik Kos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="font-bold text-primary">K</span>
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Pemilik Kos</p>
                    <p className="text-xs text-muted-foreground">Informasi tidak tersedia</p>
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t border-border">
                  <div className="text-xs text-muted-foreground">Kontak pemilik tidak tersedia</div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Facts */}
          <motion.div variants={item}>
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">Info Penting</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tanggal Tayang</span>
                  <span className="font-medium">15 Nov 2024</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Dilihat</span>
                  <span className="font-medium">1,234 kali</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tersimpan</span>
                  <span className="font-medium">89 kali</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>

      {/* Comments Section */}
      <motion.div variants={item} className="mt-8">
        <Comments listingId={id} userEmail={user?.email} userName={user?.name} />
      </motion.div>

      {/* Related Listings */}
      <motion.div variants={item}>
        <div>
          <h2 className="text-2xl font-bold mb-6">Rekomendasi Serupa</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Related Listings dapat diimplementasikan dengan memanggil KosApi.listKos() dan memfilter sesuai kebutuhan */}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
