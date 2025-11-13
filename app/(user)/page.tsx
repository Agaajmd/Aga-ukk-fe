"use client"

import { motion, useScroll, useSpring } from "framer-motion"
import { Search, MapPin, Home, Star, ChevronRight, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { useEffect, useState } from "react"
import { KosApi, ReviewApi } from "@/lib/api"
// Kos card direset sesuai permintaan: implementasi ulang sederhana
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
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })
  
  const [listings, setListings] = useState<KosItem[]>([])
  const [imageMap, setImageMap] = useState<Record<number, string>>({})
  const [facilityMap, setFacilityMap] = useState<Record<number, FacilityItem[]>>({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [reviews, setReviews] = useState<any[]>([])
  const [loadingReviews, setLoadingReviews] = useState(false)

  // Reset body opacity on mount (after logout redirect)
  useEffect(() => {
    document.body.style.opacity = '1'
    document.body.style.transition = 'opacity 0.5s ease-in'
  }, [])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setApiError('')
      try {
        console.log('[Home] Starting KosApi.listKos() call...')
        let resp = await KosApi.listKos()
        console.log('[Home] Raw response from listKos:', resp)
        let data = resp?.data || []
        console.log('[Home] Extracted data array:', data, 'isArray:', Array.isArray(data), 'length:', data?.length)

        setListings(data)
        console.log('[Home] Final listings set:', data.length, 'items. Sample:', data[0])

        const base = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'
        // FIXED: Use same simple logic as search page - don't use encodeURI
        const toUrl = (u?: string) => (u && !u.startsWith('http') ? `${base}${u}` : (u || ''))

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
        console.log('[Home] imageMap:', preMap)
        console.log('[Home] imageMap keys:', Object.keys(preMap), 'facilityMap keys:', Object.keys(preFacilities))
        console.log('[Home] Load complete. Listings:', data.length, 'imageMap size:', Object.keys(preMap).length)
        setApiError(null)
      } catch (e: any) {
        console.error('[Home] ERROR during load:', e?.message || e, 'Stack:', e?.stack)
        setListings([])
        setApiError(e?.message || 'Terjadi kesalahan saat memuat data kos')
      } finally {
        setLoading(false)
        console.log('[Home] Loading finished. Final listings:', listings.length)
      }
    }
    load()
  }, [])

  // Load reviews from multiple kos
  useEffect(() => {
    const loadReviews = async () => {
      if (listings.length === 0) return
      setLoadingReviews(true)
      try {
        console.log('[Home] Loading reviews from kos listings...')
        const allReviews: any[] = []
        
        // Get reviews from first 5 kos
        const kosToFetch = listings.slice(0, 5)
        await Promise.all(kosToFetch.map(async (kos) => {
          try {
            const { data } = await ReviewApi.listReviews(kos.id)
            if (data && data.length > 0) {
              // Add kos info to each review
              data.forEach((review: any) => {
                allReviews.push({
                  ...review,
                  kosName: kos.name,
                  kosId: kos.id
                })
              })
            }
          } catch (error) {
            console.warn(`[Home] Failed to fetch reviews for kos ${kos.id}:`, error)
          }
        }))
        
        console.log('[Home] Total reviews loaded:', allReviews.length)
        setReviews(allReviews.slice(0, 10)) // Show max 10 reviews
      } catch (error) {
        console.error('[Home] Error loading reviews:', error)
      } finally {
        setLoadingReviews(false)
      }
    }
    loadReviews()
  }, [listings])

  return (
    <>
      {/* Smooth Scroll Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary/50 origin-left z-50"
        style={{ scaleX }}
      />
      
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

        {/* Quick Stats - Responsive for Mobile */}
        <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10">
          <motion.div whileHover={{ scale: 1.05, y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
            <Card className="border-border/50 hover:border-primary/50 hover:shadow-lg transition-all duration-300">
              <CardContent className="pt-6 text-center">
                <motion.div 
                  className="text-2xl md:text-3xl font-bold text-primary"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.3 }}
                >
                  {listings.length}
                </motion.div>
                <p className="text-xs md:text-sm text-muted-foreground mt-2">Total Kos</p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05, y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
            <Card className="border-border/50 hover:border-primary/50 hover:shadow-lg transition-all duration-300">
              <CardContent className="pt-6 text-center">
                <motion.div 
                  className="text-2xl md:text-3xl font-bold text-primary"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.4 }}
                >
                  {new Set(listings.map(k => k.address?.split(',')[1]?.trim() || k.address)).size}
                </motion.div>
              <p className="text-xs md:text-sm text-muted-foreground mt-2">Lokasi</p>
            </CardContent>
          </Card>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05, y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
            <Card className="border-border/50 hover:border-primary/50 hover:shadow-lg transition-all duration-300">
              <CardContent className="pt-6 text-center">
                <motion.div 
                  className="text-2xl md:text-3xl font-bold text-primary"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.5 }}
                >
                  {listings.filter(k => (k as any).available_rooms > 0).length}
                </motion.div>
                <p className="text-xs md:text-sm text-muted-foreground mt-2">Tersedia</p>
              </CardContent>
            </Card>
          </motion.div>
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

        <div className="text-xs text-muted-foreground">
          {loading ? 'Memuat…' : `${listings?.length || 0} kos ditemukan`}
        </div>

        {!loading && apiError && (
          <div className="p-6 border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800 rounded-xl text-sm text-red-700 dark:text-red-300">
            <strong className="font-semibold">Error memuat data:</strong> {apiError}
            <div className="mt-2 text-xs">Pastikan backend berjalan dan dapat diakses.</div>
          </div>
        )}

        {!loading && !apiError && (listings?.length ?? 0) === 0 && (
          <div className="p-6 border border-border/50 rounded-xl text-center text-sm text-muted-foreground">
            Tidak ada data kos yang dapat ditampilkan.
          </div>
        )}
        {/* Grid: 2 columns on mobile, 2 on tablet, 3 on desktop */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6" data-testid="home-kos-grid">
          {(listings || []).slice(0, 6).map((raw, idx) => {
            const k: any = raw || {}
            const id = k.id ?? idx
            const name = k.name || k.title || k.nama || `Kos ${id}`
            const address = k.address || k.location || k.alamat || 'Alamat tidak tersedia'
            
            // Parse price properly - backend sends string like "Rp800.000"
            let price = 0
            const rawPrice = k.price_per_month ?? k.price ?? k.harga
            if (typeof rawPrice === 'string') {
              price = parseInt(rawPrice.replace(/[^0-9]/g, ''), 10) || 0
            } else {
              price = Number(rawPrice) || 0
            }
            
            // Get image with proper fallback - SAME AS SEARCH PAGE
            let image = '/images/no-image.png'
            if (imageMap[id]) {
              image = imageMap[id]
              console.log(`[Home] Kos ${id} (${name}): Using imageMap = ${image}`)
            } else if (k.images && Array.isArray(k.images) && k.images.length > 0) {
              image = k.images[0].url || k.images[0].file || '/images/no-image.png'
              console.log(`[Home] Kos ${id} (${name}): Using k.images = ${image}`)
            } else {
              console.log(`[Home] Kos ${id} (${name}): No image, using fallback`)
            }
            
            const facilities = (facilityMap[id] || k.facilities || []).slice(0,2)
            
            return (
              <Link key={id} href={`/kos/${id}`} className="block group">
                <Card className="overflow-hidden h-full transition-all duration-300 group-hover:shadow-xl flex flex-col">
                  <div className="relative aspect-video bg-muted overflow-hidden">
                    <img 
                      src={image} 
                      alt={name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        console.error(`[Home] Image load error for kos ${id}: ${image}`)
                        target.src = '/images/no-image.png'
                      }}
                      onLoad={() => {
                        console.log(`[Home] Image loaded successfully for kos ${id}: ${image}`)
                      }}
                    />
                  </div>
                  <CardContent className="p-3 sm:p-4 md:pt-5 space-y-2 md:space-y-3 flex-1 flex flex-col">
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm sm:text-base md:text-lg line-clamp-2 group-hover:text-primary transition-colors min-h-[2.5rem] sm:min-h-[3rem] md:min-h-[3.5rem]">
                        {name}
                      </h3>
                      <p className="text-[10px] sm:text-xs text-muted-foreground flex items-center gap-1 mt-1 sm:mt-2 line-clamp-1">
                        <MapPin size={10} className="flex-shrink-0 sm:w-3 sm:h-3" />
                        <span className="truncate">{address}</span>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1 min-h-[1.5rem]">
                      {facilities.slice(0, 2).map((f: any, i: number) => (
                        <span key={`${id}-${f?.id ?? i}`} className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {f?.facility || String(f)}
                        </span>
                      ))}
                      {facilities.length === 0 && (
                        <span className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-muted text-muted-foreground opacity-50">
                          Tidak ada fasilitas
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-2 md:pt-3 border-t border-border mt-auto">
                      <div className="text-xs">
                        <span className="block text-muted-foreground text-[10px] sm:text-xs">Mulai dari</span>
                        <span className="text-sm sm:text-base md:text-lg font-bold text-primary whitespace-nowrap">
                          Rp{price.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <Button size="sm" variant="outline" className="gap-1 flex-shrink-0 h-7 sm:h-8 md:h-9 px-2 sm:px-3">
                        <ChevronRight size={12} className="sm:w-3.5 sm:h-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </motion.section>

      {/* Reviews Slider Section */}
      <motion.section variants={item} className="space-y-6">
        <div>
          <h2 className="text-3xl md:text-4xl font-bold">⭐ Review dari Penghuni</h2>
          <p className="text-muted-foreground mt-2 text-lg">
            Dengar pengalaman mereka yang sudah menemukan kos impian
          </p>
        </div>

        {loadingReviews && (
          <div className="text-center py-8 text-muted-foreground">
            <p>Memuat review...</p>
          </div>
        )}

        {!loadingReviews && reviews.length === 0 && (
          <div className="text-center py-8 text-muted-foreground border border-dashed rounded-xl">
            <p>Belum ada review tersedia</p>
          </div>
        )}

        {!loadingReviews && reviews.length > 0 && (
          <div className="relative overflow-hidden">
            <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide">
              {reviews.map((review, index) => (
                <Card 
                  key={review.id || index} 
                  className="flex-shrink-0 w-[350px] snap-start border shadow-md hover:shadow-xl transition-shadow"
                >
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="text-4xl">
                        {review.user?.name?.[0]?.toUpperCase() || '👤'}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg">{review.user?.name || 'Anonymous'}</h4>
                        <Link href={`/kos/${review.kosId}`} className="text-sm text-primary hover:underline">
                          {review.kosName}
                        </Link>
                        <div className="flex gap-0.5 mt-2">
                          {Array.from({ length: review.rating || 5 }).map((_, i) => (
                            <Star key={i} size={16} className="fill-yellow-500 text-yellow-500" />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      "{review.comment || review.review || 'Kos yang bagus!'}"
                    </p>
                    {review.reply && (
                      <div className="mt-3 pl-4 border-l-2 border-primary/30">
                        <p className="text-xs font-semibold text-primary">Balasan Pemilik:</p>
                        <p className="text-xs text-muted-foreground mt-1">{review.reply}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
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
    </>
  )
}
