"use client"

import { motion } from "framer-motion"
import { Search, MapPin, Home, Star, ChevronRight, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { useEffect, useState } from "react"
import { KosApi } from "@/lib/api"
import type { KosItem, KosImage, FacilityItem } from "@/lib/api/types"
import { useAuth } from "@/lib/context/auth-context"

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

export default function HomePage() {
  const { user } = useAuth()
  const [listings, setListings] = useState<KosItem[]>([])
  const [imageMap, setImageMap] = useState<Record<number, string>>({})
  const [facilityMap, setFacilityMap] = useState<Record<number, FacilityItem[]>>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        let resp = await KosApi.listKos()
        let data = resp?.data || []
        // Fallback: some deployments only expose /kos/filter with ALL
        if (!Array.isArray(data) || data.length === 0) {
          try {
            const alt = await KosApi.filterKos('ALL' as any)
            if (Array.isArray(alt?.data) && alt.data.length > 0) data = alt.data
          } catch {}
        }

        setListings(data)
        console.log('[Home] jumlah kos:', data.length, 'contoh item pertama:', data[0])

        const base = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'
        const toUrl = (u?: string) => {
          if (!u) return ''
          const absolute = u.startsWith('http') ? u : `${base}${u.startsWith('/') ? '' : '/'}${u}`
          try { return encodeURI(absolute) } catch { return absolute }
        }

        // Prefill from included images/facilities if present
        const preMap: Record<number, string> = {}
        const preFacilities: Record<number, FacilityItem[]> = {}
        ;(data || []).forEach(k => {
          const f = k?.images?.[0]?.file
          if (f) preMap[k.id] = toUrl(f)
          if (Array.isArray((k as any)?.facilities)) preFacilities[k.id] = (k as any).facilities as FacilityItem[]
        })

        // Fetch only for those without included images/facilities
        const missingImg = (data || []).filter(k => !preMap[k.id])
        const missingFac = (data || []).filter(k => !preFacilities[k.id])

        if (missingImg.length > 0) {
          const promises = missingImg.map(async (k) => {
            try {
              const { data: imgs } = await KosApi.listKosImages(k.id)
              return { id: k.id, file: imgs && imgs[0]?.file }
            } catch {
              return { id: k.id, file: undefined }
            }
          })
          const results = await Promise.all(promises)
          results.forEach(r => { if (r.file) preMap[r.id] = toUrl(r.file) })
        }
        if (missingFac.length > 0) {
          const promises = missingFac.map(async (k) => {
            try {
              const { data: facs } = await KosApi.listFacilities(k.id)
              return { id: k.id, facs: (facs || []) as FacilityItem[] }
            } catch {
              return { id: k.id, facs: [] as FacilityItem[] }
            }
          })
          const results = await Promise.all(promises)
          results.forEach(r => { preFacilities[r.id] = r.facs })
        }
        setImageMap(preMap)
        setFacilityMap(preFacilities)
        console.log('[Home] imageMap keys:', Object.keys(preMap), 'facilityMap keys:', Object.keys(preFacilities))
      } catch (e: any) {
        console.error('[Home] Gagal memuat kos:', e?.message || e)
        setListings([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <motion.div initial="hidden" animate="show" variants={container} className="space-y-12 py-12">
      {/* Hero Section */}
      <motion.section variants={item} className="space-y-6 py-8 md:py-16">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
            <Zap size={16} className="text-primary" />
            <span className="text-sm font-medium text-primary">Mulai cari kos impianmu hari ini</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-balance leading-tight">Temukan Kos Impianmu</h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl">
            Platform terpercaya untuk menemukan kos terbaik di kotamu dengan harga yang kompetitif dan fasilitas lengkap
          </p>
        </div>

        {/* Search Bar */}
        <motion.div
          variants={item}
          className="bg-gradient-to-br from-primary/5 via-secondary/5 to-transparent rounded-2xl p-6 md:p-8 border border-border/50"
        >
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Cari lokasi kos..."
                className="pl-10 h-12 text-base border-border/70 focus:ring-primary"
              />
            </div>
            <Button className="h-12 px-6 md:px-8 gap-2">
              <Search size={18} />
              Cari Kos
            </Button>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div variants={item} className="grid grid-cols-3 gap-4 mt-10">
          {[
            { label: "Total Kos", value: "1,234+" },
            { label: "Kota", value: "15+" },
            { label: "User Puas", value: "50K+" },
          ].map((stat) => (
            <Card key={stat.label} className="border-border/50 hover:shadow-md transition-shadow">
              <CardContent className="pt-6 text-center">
                <div className="text-2xl md:text-3xl font-bold text-primary">{stat.value}</div>
                <p className="text-xs md:text-sm text-muted-foreground mt-2">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </motion.div>
      </motion.section>

      {/* Featured Kos */}
      <motion.section variants={item} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold">Kos Pilihan Terbaik</h2>
            <p className="text-muted-foreground mt-2">Rekomendasi unggulan untuk kenyamananmu</p>
          </div>
          <Link href="/search">
            <Button variant="outline" className="gap-2 bg-transparent hover:bg-muted">
              Lihat Semua
              <ChevronRight size={16} />
            </Button>
          </Link>
        </div>

        <div className="text-xs text-muted-foreground">{loading ? 'Memuat…' : `${listings?.length || 0} kos ditemukan`}</div>

        {!loading && (listings?.length ?? 0) === 0 && (
          <div className="p-6 border border-border/50 rounded-xl text-center text-sm text-muted-foreground">
            Tidak ada data kos yang dapat ditampilkan.
            <div className="mt-2 text-xs">Pastikan backend berjalan di <span className="font-mono">{process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'}</span> dan endpoint <span className="font-mono">/kos</span> merespons JSON.</div>
          </div>
        )}
        <motion.div variants={container} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(listings || []).slice(0, 6).map((kos, idx) => {
            const k: any = kos as any
            const facilities = (facilityMap[k?.id] || k?.facilities || []).slice(0, 2)
            const displayName = k?.name || k?.title || k?.nama || `Kos ${k?.id ?? idx+1}`
            const displayAddress = k?.address || k?.location || k?.alamat || 'Alamat tidak tersedia'
            const price = k?.price_per_month ?? k?.price ?? k?.harga ?? 0
            const desc = k?.description || k?.deskripsi || ''
            const gender = (k?.gender || '').toString().toUpperCase()
            return (
              <motion.div key={k?.id || idx} variants={item}>
                <Link href={`/kos/${k?.id ?? ''}`}>
                  <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer h-full hover:border-primary/50">
                    <div className="relative aspect-video min-h-[180px] overflow-hidden bg-muted">
                      <img src={imageMap[k?.id] || "/placeholder.svg"} alt={displayName} className="w-full h-full object-cover" />
                    </div>
                    <CardContent className="pt-5 space-y-3">
                      <div>
                        <h3 className="font-semibold text-lg line-clamp-2">{displayName}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <MapPin size={14} />
                          {displayAddress}
                        </p>
                        {desc && (
                          <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{desc}</p>
                        )}
                        {gender && (
                          <span className="inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                            {gender === 'MALE' ? 'Putra' : gender === 'FEMALE' ? 'Putri' : 'Campur'}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {facilities.map((f: any) => (
                          <span key={`${k?.id ?? idx}-${f?.id ?? f}`} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                            {f.facility}
                          </span>
                        ))}
                        {facilities.length === 0 && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground opacity-50">Tidak ada fasilitas</span>
                        )}
                      </div>
                      <div className="flex items-end justify-between pt-3 border-t border-border">
                        <div>
                          <p className="text-xs text-muted-foreground">Mulai dari</p>
                          <p className="text-xl font-bold text-primary">Rp{(Number(price) || 0).toLocaleString('id-ID')}</p>
                        </div>
                        <Button size="sm" className="gap-1">
                          <ChevronRight size={14} />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            )
          })}
        </motion.div>
      </motion.section>

      {/* Features Section */}
      <motion.section
        variants={item}
        className="bg-gradient-to-br from-primary/5 via-secondary/5 to-transparent rounded-3xl p-8 md:p-16 space-y-10 border border-border/50"
      >
        <div>
          <h2 className="text-3xl md:text-4xl font-bold">Mengapa Pilih KosFinder?</h2>
          <p className="text-muted-foreground mt-3 text-lg">
            Platform terpercaya dengan fitur lengkap dan user-friendly
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {[
            {
              icon: <Search className="w-6 h-6" />,
              title: "Pencarian Mudah",
              description: "Filter berdasarkan harga, fasilitas, lokasi, dan preferences Anda dengan instant results",
            },
            {
              icon: <Home className="w-6 h-6" />,
              title: "Pilihan Lengkap",
              description: "Ribuan pilihan kos dari yang terjangkau hingga luxury di berbagai kota",
            },
            {
              icon: <Star className="w-6 h-6" />,
              title: "Terpercaya & Terverifikasi",
              description: "Semua listing diverifikasi langsung oleh tim untuk memastikan kualitas dan keamanan",
            },
            {
              icon: <MapPin className="w-6 h-6" />,
              title: "Lokasi Strategis",
              description: "Temukan kos dekat kampus, kantor, mall, atau pusat kota sesuai kebutuhan Anda",
            },
          ].map((feature, index) => (
            <motion.div key={index} variants={item} className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center text-primary">
                {feature.icon}
              </div>
              <div>
                <h3 className="font-semibold text-lg">{feature.title}</h3>
                <p className="text-muted-foreground text-sm mt-1">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* CTA Section */}
      {!user && (
        <motion.section
          variants={item}
          className="bg-gradient-to-r from-primary to-secondary rounded-3xl p-8 md:p-12 text-center space-y-6"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground">Siap Mencari Kos Impianmu?</h2>
          <p className="text-primary-foreground/80 text-lg max-w-xl mx-auto">
            Daftar sekarang dan dapatkan akses ke semua kos eksklusif dengan berbagai penawaran menarik
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" variant="secondary" className="gap-2">
                Daftar Sekarang
                <ChevronRight size={18} />
              </Button>
            </Link>
            <Link href="/search">
              <Button
                size="lg"
                variant="outline"
                className="gap-2 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 bg-transparent"
              >
                Jelajahi Kos
              </Button>
            </Link>
          </div>
        </motion.section>
      )}
    </motion.div>
  )
}
