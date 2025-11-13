"use client"

import { motion, useScroll, useSpring } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SearchIcon, MapPin, Heart, ChevronRight } from "lucide-react"
import Link from "next/link"
import { KosApi } from "@/lib/api"
import type { KosItem, FacilityItem } from "@/lib/api/types"
import { useAuth } from "@/lib/context/auth-context"
import { useEffect, useState } from "react"

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
}

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 },
}

export default function SearchPage() {
  const { user, toggleSaved } = useAuth()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })
  
  const [searchTerm, setSearchTerm] = useState("")
  const [priceFilter, setPriceFilter] = useState("all")
  const [savedKos, setSavedKos] = useState<number[]>([])
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female' | 'mixed'>('all')
  const [listings, setListings] = useState<KosItem[]>([])
  const [loading, setLoading] = useState(false)
  const [imageMap, setImageMap] = useState<Record<number, string>>({})
  const [facilityMap, setFacilityMap] = useState<Record<number, FacilityItem[]>>({})
  const [apiError, setApiError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        console.log('[Search] Calling KosApi.listKos()...')
        const resp = await KosApi.listKos()
        console.log('[Search] Response:', resp)
        const data = resp?.data || []
        console.log('[Search] Extracted data:', data, 'length:', data?.length)
        setListings(data || [])
        const base = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'
        const toUrl = (u?: string) => (u && !u.startsWith('http') ? `${base}${u}` : (u || ''))
        const preMap: Record<number, string> = {}
        const preFacilities: Record<number, FacilityItem[]> = {}
        ;(data || []).forEach(k => {
          const f = k?.images?.[0]?.file
          if (f) preMap[k.id] = toUrl(f)
          if (Array.isArray((k as any)?.facilities)) preFacilities[k.id] = (k as any).facilities as FacilityItem[]
        })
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
              return { id: k.id, facs: facs || [] }
            } catch {
              return { id: k.id, facs: [] as FacilityItem[] }
            }
          })
          const results = await Promise.all(promises)
          results.forEach(r => { preFacilities[r.id] = r.facs })
        }
        setImageMap(preMap)
        setFacilityMap(preFacilities)
        console.log('[Search] Load complete. Listings:', data.length, 'imageMap:', Object.keys(preMap).length)
        setApiError(null)
      } catch (e: any) {
        console.error('[Search] ERROR loading kos:', e?.message || e, 'Stack:', e?.stack)
        setListings([])
        setApiError(e?.message || 'Terjadi kesalahan saat memuat data kos')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  useEffect(() => {
    setSavedKos(user?.savedKos || [])
  }, [user?.savedKos])

  const filteredListings = (Array.isArray(listings) ? listings : []).filter((kos) => {
    const k: any = kos as any
    const nameStr = (k?.name || k?.title || k?.nama || '').toString().toLowerCase()
    const addrStr = (k?.address || k?.location || k?.alamat || '').toString().toLowerCase()
    const matchesSearch = nameStr.includes(searchTerm.toLowerCase()) || addrStr.includes(searchTerm.toLowerCase())

    // Price filter
    const price = Number(kos.price_per_month || 0)
    let matchesPrice = true
    if (priceFilter === 'under1') matchesPrice = price < 1_000_000
    else if (priceFilter === '1to2') matchesPrice = price >= 1_000_000 && price < 2_000_000
    else if (priceFilter === 'over2') matchesPrice = price >= 2_000_000

    // Gender filter (backend uses MALE/FEMALE/ALL)
    const backendGender = (k?.gender || '').toString().toLowerCase()
    const mappedGender = backendGender === 'all' ? 'mixed' : backendGender === 'male' ? 'male' : backendGender === 'female' ? 'female' : 'mixed'
    const matchesGender = genderFilter === 'all' || mappedGender === genderFilter

    return matchesSearch && matchesPrice && matchesGender
  })

  const toggleSave = (id: number) => {
    toggleSaved(id)
    setSavedKos((prev) => (prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id]))
  }

  return (
    <>
      {/* Smooth Scroll Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary/50 origin-left z-50"
        style={{ scaleX }}
      />
      
      <motion.div initial="hidden" animate="show" variants={container} className="space-y-8 py-8">
        {/* Search Header */}
        <motion.div variants={item} className="space-y-6">
          <h1 className="text-3xl font-bold">Cari Kos</h1>

        {/* Search Bar */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Cari nama atau lokasi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-12"
            />
          </div>
        </div>
      </motion.div>

      {/* Filter & Results */}
  <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar Filters */}
        <motion.div variants={item} className="lg:col-span-1">
          <div className="space-y-4 sticky top-24">
            {/* Price Filter */}
            <Card className="border-border/50">
              <CardContent className="pt-6 space-y-3">
                <h3 className="font-semibold mb-4">Filter Harga</h3>
                {[
                  { value: "all", label: "Semua Harga" },
                  { value: "under1", label: "Dibawah Rp 1 Juta" },
                  { value: "1to2", label: "Rp 1-2 Juta" },
                  { value: "over2", label: "Diatas Rp 2 Juta" },
                ].map((option) => (
                  <label key={option.value} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="price"
                      value={option.value}
                      checked={priceFilter === option.value}
                      onChange={(e) => setPriceFilter(e.target.value)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">{option.label}</span>
                  </label>
                ))}
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardContent className="pt-6 space-y-3">
                <h3 className="font-semibold mb-4">Filter Gender</h3>
                {[
                  { value: 'all', label: 'Semua' },
                  { value: 'male', label: 'Putra' },
                  { value: 'female', label: 'Putri' },
                  { value: 'mixed', label: 'Campur' },
                ].map((option) => (
                  <label key={option.value} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value={option.value}
                      checked={genderFilter === option.value}
                      onChange={(e) => setGenderFilter(e.target.value as any)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">{option.label}</span>
                  </label>
                ))}
              </CardContent>
            </Card>
          </div>
        </motion.div>

         {/* Results */}
  <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6" data-testid="search-kos-grid">
          <div className="col-span-full text-xs text-muted-foreground mb-1">{loading ? 'Memuat…' : `${filteredListings.length} kos cocok filter`}</div>
          {loading && <div className="text-sm text-muted-foreground">Memuat...</div>}
          {!loading && apiError && (
            <div className="col-span-full p-6 border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800 rounded-xl text-sm text-red-700 dark:text-red-300">
              <strong className="font-semibold">Error memuat data:</strong> {apiError}
              <div className="mt-2 text-xs">Pastikan backend berjalan dan dapat diakses. Periksa console browser untuk detail lengkap.</div>
            </div>
          )}
          {!loading && !apiError && (filteredListings.length === 0) && (
            <div className="col-span-full text-sm text-muted-foreground p-6 border border-border/50 rounded-xl">
              Tidak ada kos yang cocok dengan filter Anda.
              <div className="mt-2 text-xs">Coba ubah filter harga atau gender untuk melihat lebih banyak hasil.</div>
            </div>
          )}
          {!loading && filteredListings.map((raw, idx) => {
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
            
            // Get image with proper fallback
            let image = '/images/no-image.png'
            if (imageMap[id]) {
              image = imageMap[id]
            } else if (k.images && Array.isArray(k.images) && k.images.length > 0) {
              image = k.images[0].url || k.images[0].file || '/images/no-image.png'
            }
            
            const facilities = (facilityMap[id] || k.facilities || []).slice(0,3)
            
            return (
              <Card key={id} className="overflow-hidden hover:shadow-xl transition-all duration-300 h-full flex flex-col">
                <div className="relative aspect-video bg-muted overflow-hidden">
                  <img 
                    src={image} 
                    alt={name} 
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.src = '/images/no-image.png'
                    }}
                  />
                  <button
                    onClick={(e) => {
                      e.preventDefault()
                      toggleSave(id)
                    }}
                    className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110"
                  >
                    <Heart size={18} className={savedKos.includes(id) ? "fill-red-500 text-red-500" : "text-gray-400"} />
                  </button>
                </div>
                <CardContent className="pt-4 space-y-3 flex-1 flex flex-col">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg line-clamp-2 min-h-[3.5rem]">{name}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-2 line-clamp-1">
                      <MapPin size={14} className="flex-shrink-0" />
                      <span className="truncate">{address}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1 min-h-[1.5rem]">
                    {facilities.map((f: any, i: number) => (
                      <span key={`${id}-${f?.id ?? i}`} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                        {f?.facility || String(f)}
                      </span>
                    ))}
                    {facilities.length === 0 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground opacity-50">
                        Tidak ada fasilitas
                      </span>
                    )}
                  </div>
                  <div className="flex items-end justify-between pt-4 border-t border-border mt-auto">
                    <div>
                      <p className="text-xs text-muted-foreground">Harga per bulan</p>
                      <div className="flex items-center gap-1 text-xl font-bold text-primary whitespace-nowrap">
                        Rp{price.toLocaleString('id-ID')}
                      </div>
                    </div>
                    <Link href={`/kos/${id}`}>
                      <Button size="sm" className="gap-1 flex-shrink-0">
                        <ChevronRight size={14} />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
      </motion.div>
    </>
  )
}
