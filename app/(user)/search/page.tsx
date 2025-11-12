"use client"

import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SearchIcon, MapPin, DollarSign, Heart, Star, ChevronRight } from "lucide-react"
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
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState("")
  const [priceFilter, setPriceFilter] = useState("all")
  const [savedKos, setSavedKos] = useState<number[]>([])
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female' | 'mixed'>('all')
  const [listings, setListings] = useState<KosItem[]>([])
  const [loading, setLoading] = useState(false)
  const [imageMap, setImageMap] = useState<Record<number, string>>({})
  const [facilityMap, setFacilityMap] = useState<Record<number, FacilityItem[]>>({})

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const { data } = await KosApi.listKos()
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
      } catch (e: any) {
        console.error('Gagal memuat kos:', e?.message || e)
        setListings([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filteredListings = (Array.isArray(listings) ? listings : []).filter((kos) => {
    const k: any = kos as any
    const nameStr = (k?.name || k?.title || k?.nama || '').toString().toLowerCase()
    const addrStr = (k?.address || k?.location || k?.alamat || '').toString().toLowerCase()
    const matchesSearch = nameStr.includes(searchTerm.toLowerCase()) || addrStr.includes(searchTerm.toLowerCase())

  if (priceFilter === "under1") return matchesSearch && kos.price_per_month < 1000000
  if (priceFilter === "1to2") return matchesSearch && kos.price_per_month >= 1000000 && kos.price_per_month < 2000000
  if (priceFilter === "over2") return matchesSearch && kos.price_per_month >= 2000000

  const backendGender = (k?.gender || '').toString().toLowerCase() // 'MALE' | 'FEMALE' | 'ALL'
  const mappedGender = backendGender === 'all' ? 'mixed' : backendGender === 'male' ? 'male' : backendGender === 'female' ? 'female' : 'mixed'
  const matchesGender = genderFilter === 'all' || mappedGender === genderFilter

    return matchesSearch && matchesGender
  })

  const toggleSave = (id: number) => {
    setSavedKos((prev) => (prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id]))
  }

  return (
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
        <motion.div variants={container} className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="col-span-full text-xs text-muted-foreground mb-1">{loading ? 'Memuat…' : `${filteredListings.length} kos cocok filter`}</div>
          {loading && <div className="text-sm text-muted-foreground">Memuat...</div>}
          {!loading && (filteredListings.length === 0) && (
            <div className="text-sm text-muted-foreground p-6 border border-border/50 rounded-xl">
              Tidak ada kos yang cocok.
              <div className="mt-2 text-xs">Pastikan backend berjalan di <span className="font-mono">{process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'}</span> dan endpoint <span className="font-mono">/kos</span> mengembalikan JSON.</div>
            </div>
          )}
          {!loading && filteredListings.map((kos, idx) => {
            const k: any = kos as any
            const displayName = k?.name || k?.title || k?.nama || `Kos ${k?.id ?? idx+1}`
            const displayAddress = k?.address || k?.location || k?.alamat || 'Alamat tidak tersedia'
            const price = k?.price_per_month ?? k?.price ?? k?.harga ?? 0
            const facilities = (facilityMap[k?.id] || k?.facilities || []).slice(0, 3)
            const desc = k?.description || k?.deskripsi || ''
            const gender = (k?.gender || '').toString().toUpperCase()
            return (
              <motion.div key={k?.id || idx} variants={item}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col">
                  <div className="relative aspect-video min-h-[180px] overflow-hidden bg-muted">
                    <img
                      src={imageMap[k?.id] || "/placeholder.svg"}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => toggleSave(k?.id)}
                      className="absolute top-3 right-3 p-2 bg-white rounded-full shadow hover:shadow-lg transition"
                    >
                      <Heart
                        size={18}
                        className={savedKos.includes(k?.id) ? "fill-red-500 text-red-500" : "text-gray-400"}
                      />
                    </button>
                  </div>
                  <CardContent className="pt-4 space-y-3 flex-1 flex flex-col">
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
                          {f?.facility || String(f)}
                        </span>
                      ))}
                      {facilities.length === 0 && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground opacity-50">Tidak ada fasilitas</span>
                      )}
                    </div>
                    <div className="flex items-end justify-between pt-4 border-t border-border mt-auto">
                      <div>
                        <p className="text-xs text-muted-foreground">Harga per bulan</p>
                        <div className="flex items-center gap-1 text-xl font-bold text-primary">
                          <DollarSign size={16} />
                          {(Number(price) / 1000000).toFixed(1)}J
                        </div>
                      </div>
                      <Link href={`/kos/${k?.id ?? ''}`}>
                        <Button size="sm" className="gap-1">
                          <ChevronRight size={14} />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </motion.div>
  )
}
