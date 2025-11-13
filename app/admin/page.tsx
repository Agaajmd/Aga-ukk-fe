"use client"

import { useEffect, useMemo, useState } from "react"
import { motion, useScroll, useSpring } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Edit, Trash2, Settings2 } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/enhanced-toast"
import { KosApi } from "@/lib/api"
import type { FacilityItem, KosItem, Gender, KosImage } from "@/lib/api/types"
import { getToken } from "@/lib/auth/token"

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
type Listing = KosItem
type Facility = FacilityItem

export default function AdminDashboard() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })
  
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [editItem, setEditItem] = useState<Listing | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const toast = useToast()

  const [selected, setSelected] = useState<number | null>(null)
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [loadingFacilities, setLoadingFacilities] = useState(false)
  const [images, setImages] = useState<KosImage[]>([])
  const [loadingImages, setLoadingImages] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  // Facilities state management
  const [addFacilityOpen, setAddFacilityOpen] = useState(false)
  const [editFacilityItem, setEditFacilityItem] = useState<any | null>(null)
  const [deleteFacilityId, setDeleteFacilityId] = useState<number | null>(null)
  const [facilityName, setFacilityName] = useState('')
  const [savingFacility, setSavingFacility] = useState(false)

  const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'

  const refreshListings = async () => {
    setLoading(true)
    try {
  const { data } = await KosApi.listKos()
  // Normalize API response to an array to avoid runtime errors
  const arr = Array.isArray(data) ? data : []
  setListings(arr)
  if (!selected && arr[0]) setSelected(arr[0].id)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { refreshListings() }, [])
  useEffect(() => { if (!selected && listings[0]?.id) setSelected(listings[0].id) }, [listings, selected])

  const loadFacilities = async () => {
    if (!selected) return
    setLoadingFacilities(true)
    try {
      // GET /kos-facility/:kosId - No auth required
      console.log('[Dashboard] Fetching facilities for kos:', selected)
      console.log('[Dashboard] API URL:', `${API_BASE}/kos-facility/${selected}`)
      
      const response = await fetch(`${API_BASE}/kos-facility/${selected}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      
      console.log('[Dashboard] Response status:', response.status)
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('[Dashboard] Error response:', errorData)
        throw new Error(errorData.message || 'Failed to fetch facilities')
      }
      
      const result = await response.json()
      console.log('[Dashboard] Raw result:', result)
      console.log('[Dashboard] Result type:', typeof result)
      console.log('[Dashboard] Is array?', Array.isArray(result))
      console.log('[Dashboard] Has data?', result?.data)
      console.log('[Dashboard] Has facilities?', result?.facilities)
      console.log('[Dashboard] Is data array?', Array.isArray(result?.data))
      
      // Handle multiple possible response formats
      let facilitiesData: any[] = []
      
      if (Array.isArray(result)) {
        // Direct array: [{id, facility, kosId}, ...]
        facilitiesData = result
        console.log('[Dashboard] Format: Direct array')
      } else if (Array.isArray(result?.data)) {
        // Wrapped in data: {data: [{...}]}
        facilitiesData = result.data
        console.log('[Dashboard] Format: Wrapped in data')
      } else if (Array.isArray(result?.facilities)) {
        // Wrapped in facilities: {facilities: [{...}]}
        facilitiesData = result.facilities
        console.log('[Dashboard] Format: Wrapped in facilities')
      } else if (result && typeof result === 'object') {
        // Single object, wrap in array
        facilitiesData = [result]
        console.log('[Dashboard] Format: Single object')
      }
      
      console.log('[Dashboard] Processed facilities:', facilitiesData)
      console.log('[Dashboard] Facilities count:', facilitiesData.length)
      
      setFacilities(facilitiesData)
    } catch (error: any) {
      console.error('[Dashboard] Error loading facilities:', error)
      toast.error('Gagal', error.message || 'Gagal memuat fasilitas')
      setFacilities([])
    } finally {
      setLoadingFacilities(false)
    }
  }
  useEffect(() => { loadFacilities() }, [selected])

  const loadImages = async () => {
    if (!selected) return
    setLoadingImages(true)
    try {
      const { data } = await KosApi.listKosImages(selected)
      setImages(data || [])
    } finally {
      setLoadingImages(false)
    }
  }
  useEffect(() => { loadImages() }, [selected])

  const createListing = async (form: FormData) => {
    const fd = new FormData()
    fd.append('name', String(form.get('name') || ''))
    fd.append('address', String(form.get('address') || ''))
    fd.append('price_per_month', String(form.get('price_per_month') || '0'))
    fd.append('gender', String(form.get('gender') || 'ALL'))
    try {
      await KosApi.createKos(fd)
      toast.success('Berhasil', 'Kos ditambahkan')
      setAddOpen(false)
      refreshListings()
    } catch (e) {
      toast.error('Gagal', 'Gagal menambah kos')
    }
  }

  const saveEdit = async (form: FormData) => {
    if (!editItem) return
    const body: any = {
      name: String(form.get('name') || editItem.name),
      address: String(form.get('address') || editItem.address),
      price_per_month: Number(form.get('price_per_month') || editItem.price_per_month),
      gender: String(form.get('gender') || editItem.gender) as Gender,
    }
    try {
      await KosApi.updateKos(editItem.id, body)
      toast.success('Berhasil', 'Kos diperbarui')
      setEditItem(null)
      refreshListings()
    } catch (e) {
      toast.error('Gagal', 'Gagal memperbarui kos')
    }
  }

  const confirmDelete = async () => {
    if (!deleteId) return
    try {
      await KosApi.deleteKos(deleteId)
      toast.success('Berhasil', 'Kos dihapus')
      setDeleteId(null)
      refreshListings()
    } catch (e) {
      toast.error('Gagal', 'Gagal menghapus kos')
    }
  }

  // Facilities handlers within dashboard - Fixed to use correct endpoint structure
  const createFacility = async () => {
    if (!selected || !facilityName.trim()) {
      toast.error('Gagal', 'Nama fasilitas harus diisi')
      return
    }
    
    setSavingFacility(true)
    try {
      const token = getToken()
      
      if (!token) {
        toast.error('Error', 'Token tidak ditemukan. Silakan login kembali.')
        return
      }

      console.log('[Dashboard] Creating facility:', { kosId: selected, facility: facilityName })
      console.log('[Dashboard] Token:', token ? 'exists' : 'missing')
      const response = await fetch(`${API_BASE}/kos-facility`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          kosId: selected,
          facility: facilityName
        })
      })

      console.log('[Dashboard] Create response status:', response.status)

      if (response.status === 401) {
        toast.error('Unauthorized', 'Token expired. Silakan login kembali.')
        return
      }

      if (!response.ok) {
        const result = await response.json().catch(() => ({}))
        console.error('[Dashboard] Error response:', result)
        throw new Error(result.message || 'Gagal menambah fasilitas')
      }

      const result = await response.json()
      console.log('[Dashboard] Facility created:', result)

      toast.success('Berhasil', 'Fasilitas ditambahkan')
      setAddFacilityOpen(false)
      setFacilityName('')
      
      // Reload facilities after successful creation
      console.log('[Dashboard] Reloading facilities after create...')
      await loadFacilities()
    } catch (e: any) {
      console.error('[Dashboard] Error adding facility:', e)
      toast.error('Gagal', e.message || 'Gagal menambah fasilitas')
    } finally {
      setSavingFacility(false)
    }
  }

  const updateFacility = async () => {
    if (!editFacilityItem || !facilityName.trim()) {
      toast.error('Gagal', 'Nama fasilitas harus diisi')
      return
    }

    setSavingFacility(true)
    try {
      const token = getToken()
      
      if (!token) {
        toast.error('Error', 'Token tidak ditemukan. Silakan login kembali.')
        return
      }

      console.log('[Dashboard] Updating facility:', editFacilityItem.id)
      const response = await fetch(`${API_BASE}/kos-facility/${editFacilityItem.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          facility: facilityName
        })
      })

      if (response.status === 401) {
        toast.error('Unauthorized', 'Token expired. Silakan login kembali.')
        return
      }

      if (!response.ok) {
        const result = await response.json().catch(() => ({}))
        throw new Error(result.message || 'Gagal mengupdate fasilitas')
      }

      toast.success('Berhasil', 'Fasilitas diperbarui')
      setEditFacilityItem(null)
      setFacilityName('')
      loadFacilities()
    } catch (e: any) {
      console.error('[Dashboard] Error updating facility:', e)
      toast.error('Gagal', e.message || 'Gagal memperbarui fasilitas')
    } finally {
      setSavingFacility(false)
    }
  }

  const deleteFacility = async () => {
    if (!deleteFacilityId) return

    setSavingFacility(true)
    try {
      const token = getToken()
      
      if (!token) {
        toast.error('Error', 'Token tidak ditemukan. Silakan login kembali.')
        return
      }

      console.log('[Dashboard] Deleting facility:', deleteFacilityId)
      const response = await fetch(`${API_BASE}/kos-facility/${deleteFacilityId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.status === 401) {
        toast.error('Unauthorized', 'Token expired. Silakan login kembali.')
        return
      }

      if (!response.ok) {
        const result = await response.json().catch(() => ({}))
        throw new Error(result.message || 'Gagal menghapus fasilitas')
      }

      toast.success('Berhasil', 'Fasilitas dihapus')
      setDeleteFacilityId(null)
      loadFacilities()
    } catch (e: any) {
      console.error('[Dashboard] Error deleting facility:', e)
      toast.error('Gagal', e.message || 'Gagal menghapus fasilitas')
    } finally {
      setSavingFacility(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    } else {
      setSelectedFile(null)
      setImagePreview(null)
    }
  }

  const uploadImage = async (form: FormData) => {
    if (!selected) return
    const file = selectedFile || (form.get('image') as File | null) || null
    if (!file || file.size === 0) {
      toast.error('Gagal', 'Pilih file gambar terlebih dahulu')
      return
    }
    try {
      await KosApi.uploadKosImage(selected, file)
      toast.success('Berhasil', 'Gambar diunggah')
      ;(document.getElementById('image-form') as HTMLFormElement)?.reset()
      setImagePreview(null)
      setSelectedFile(null)
      loadImages()
    } catch (e: any) {
      toast.error('Gagal', e?.message || 'Gagal mengunggah gambar')
    }
  }
  
  // Defensive: ensure array to avoid runtime on stale builds
  const all = useMemo(() => (Array.isArray(listings) ? listings : []), [listings])

  return (
    <>
      {/* Smooth Scroll Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary/50 origin-left z-50"
        style={{ scaleX }}
      />
      
      <motion.div initial="hidden" animate="show" variants={container} className="space-y-6 sm:space-y-7 md:space-y-8 py-4 sm:py-6 md:py-8 px-3 sm:px-4">
        <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Dashboard Admin</h1>
            <p className="text-muted-foreground mt-1 sm:mt-2 text-xs sm:text-sm">Kelola listing aktif & tidak aktif dan fasilitasnya</p>
          </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1.5 sm:gap-2 h-9 sm:h-10 text-sm w-full sm:w-auto"><Plus size={16} className="sm:w-[18px] sm:h-[18px]"/><span className="hidden sm:inline">Tambah Kos</span><span className="inline sm:hidden">Tambah</span></Button>
          </DialogTrigger>
          <DialogContent className="rounded-2xl">
            <DialogHeader><DialogTitle>Tambah Kos</DialogTitle></DialogHeader>
            <form action={createListing} className="space-y-3">
              <Input name="name" placeholder="Nama" required />
              <Input name="address" placeholder="Alamat" required />
              <Input name="price_per_month" type="number" placeholder="Harga per bulan" required />
              <div className="flex gap-2 flex-wrap">
                {[['MALE','Putra'],['FEMALE','Putri'],['ALL','Campur']].map(([v,l]) => (
                  <label key={v} className="text-xs flex items-center gap-2 border rounded-full px-3 py-1">
                    <input type="radio" name="gender" value={v} defaultChecked={v==='ALL'} /> {l}
                  </label>
                ))}
              </div>
              <Button type="submit" className="w-full">Simpan</Button>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* All Kos */}
      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardHeader className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-6">
            <div>
              <CardTitle className="text-base sm:text-lg md:text-xl">Daftar Kos</CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-0.5 sm:mt-1">Semua kos milik anda</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            {loading && <div className="text-xs sm:text-sm text-muted-foreground">Memuat...</div>}
            {!loading && (all?.length ?? 0) === 0 && (
              <div className="text-xs sm:text-sm text-muted-foreground">Belum ada kos.</div>
            )}
            <div className="space-y-3 sm:space-y-4">
              {all.map(l => (
                <div key={l.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 sm:p-4 border border-border rounded-lg hover:bg-muted/50 transition">
                  <div className="flex-1">
                    <p className="font-medium text-sm sm:text-base">{l.name}</p>
                    <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">{l.address} • Rp {l.price_per_month.toLocaleString('id-ID')}/bulan</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Dialog open={!!editItem && editItem.id === l.id} onOpenChange={(o) => { if (!o) setEditItem(null); else setEditItem(l) }}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="icon" className="h-8 w-8 sm:h-9 sm:w-9"><Edit size={14} className="sm:w-[18px] sm:h-[18px]"/></Button>
                      </DialogTrigger>
                      <DialogContent className="rounded-2xl">
                        <DialogHeader><DialogTitle>Edit Kos</DialogTitle></DialogHeader>
                        <form action={saveEdit} className="space-y-3">
                          <Input name="name" defaultValue={l.name} />
                          <Input name="address" defaultValue={l.address} />
                          <Input name="price_per_month" type="number" defaultValue={l.price_per_month} />
                          <div className="flex gap-2 flex-wrap">
                            {[['MALE','Putra'],['FEMALE','Putri'],['ALL','Campur']].map(([v,label]) => (
                              <label key={v} className="text-xs flex items-center gap-2 border rounded-full px-3 py-1">
                                <input type="radio" name="gender" value={v} defaultChecked={l.gender===v} /> {label}
                              </label>
                            ))}
                          </div>
                          <Button type="submit" className="w-full">Simpan</Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                    <AlertDialog open={deleteId === l.id} onOpenChange={(o) => { if (!o) setDeleteId(null); else setDeleteId(l.id) }}>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="icon" className="h-8 w-8 sm:h-9 sm:w-9"><Trash2 size={14} className="sm:w-[18px] sm:h-[18px] text-destructive"/></Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="rounded-2xl">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Hapus Kos?</AlertDialogTitle>
                          <AlertDialogDescription>Tindakan ini tidak dapat dibatalkan.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="flex gap-2 justify-end">
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction onClick={confirmDelete}>Hapus</AlertDialogAction>
                        </div>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
      

      {/* Facilities Management for selected listing */}
      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardHeader className="px-4 sm:px-6 py-4 sm:py-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Settings2 className="text-primary w-4 h-4 sm:w-5 sm:h-5" />
                <div>
                  <CardTitle className="text-base sm:text-lg md:text-xl">Manajemen Fasilitas</CardTitle>
                  <CardDescription className="text-xs sm:text-sm mt-0.5">Kelola fasilitas untuk listing terpilih</CardDescription>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                <select 
                  value={selected ?? ''} 
                  onChange={(e) => setSelected(Number(e.target.value))} 
                  className="h-8 sm:h-9 rounded-md border bg-transparent px-3 text-xs sm:text-sm w-full sm:w-auto"
                >
                  {(Array.isArray(listings) ? listings : []).map(l => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
                <Dialog open={addFacilityOpen} onOpenChange={setAddFacilityOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      variant="default" 
                      size="sm" 
                      className="h-8 sm:h-9 text-xs sm:text-sm w-full sm:w-auto"
                      disabled={!selected}
                      onClick={() => setFacilityName('')}
                    >
                      <Plus size={14} className="sm:w-4 sm:h-4 mr-1" />
                      Tambah Fasilitas
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Tambah Fasilitas</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <label htmlFor="facility-name" className="text-sm font-medium">
                          Nama Fasilitas
                        </label>
                        <Input
                          id="facility-name"
                          placeholder="Contoh: WiFi, AC, TV, dll"
                          value={facilityName}
                          onChange={(e) => setFacilityName(e.target.value)}
                          disabled={savingFacility}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end">
                      <Button 
                        variant="outline" 
                        onClick={() => setAddFacilityOpen(false)}
                        disabled={savingFacility}
                      >
                        Batal
                      </Button>
                      <Button 
                        onClick={createFacility}
                        disabled={savingFacility}
                      >
                        {savingFacility ? 'Menyimpan...' : 'Simpan'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            {loadingFacilities && (
              <div className="text-xs sm:text-sm text-muted-foreground">Memuat fasilitas...</div>
            )}
            {!loadingFacilities && facilities.length === 0 && (
              <div className="text-xs sm:text-sm text-muted-foreground">
                Belum ada fasilitas. Klik tombol "Tambah" untuk menambahkan.
                <div className="text-[10px] sm:text-xs mt-2 opacity-50">
                  Debug: selected={selected}, facilities.length={facilities.length}
                </div>
              </div>
            )}
            <div className="space-y-2 sm:space-y-3">
              {facilities.map(f => (
                <motion.div 
                  key={f.id} 
                  className="p-3 sm:p-4 border border-border rounded-lg sm:rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-0 hover:bg-muted/40 transition"
                  whileHover={{ scale: 1.01 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="flex-1">
                    <p className="font-medium text-sm sm:text-base">{(f as any).name || f.facility || 'N/A'}</p>
                    <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">ID: {f.id}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Dialog 
                      open={editFacilityItem?.id === f.id} 
                      onOpenChange={(open) => {
                        if (open) {
                          setEditFacilityItem(f)
                          setFacilityName((f as any).name || f.facility || '')
                        } else {
                          setEditFacilityItem(null)
                          setFacilityName('')
                        }
                      }}
                    >
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="h-8 sm:h-9 text-xs sm:text-sm">
                          <Edit size={14} className="sm:w-4 sm:h-4 mr-1" />
                          Edit
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Edit Fasilitas</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <label htmlFor="edit-facility-name" className="text-sm font-medium">
                              Nama Fasilitas
                            </label>
                            <Input
                              id="edit-facility-name"
                              value={facilityName}
                              onChange={(e) => setFacilityName(e.target.value)}
                              disabled={savingFacility}
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button 
                            variant="outline" 
                            onClick={() => {
                              setEditFacilityItem(null)
                              setFacilityName('')
                            }}
                            disabled={savingFacility}
                          >
                            Batal
                          </Button>
                          <Button 
                            onClick={updateFacility}
                            disabled={savingFacility}
                          >
                            {savingFacility ? 'Menyimpan...' : 'Update'}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    
                    <AlertDialog 
                      open={deleteFacilityId === f.id} 
                      onOpenChange={(open) => setDeleteFacilityId(open ? f.id : null)}
                    >
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm" className="h-8 sm:h-9 text-xs sm:text-sm">
                          <Trash2 size={14} className="sm:w-4 sm:h-4 mr-1" />
                          Hapus
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Hapus Fasilitas?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Apakah Anda yakin ingin menghapus fasilitas <strong>{(f as any).name || f.facility}</strong>?
                            Tindakan ini tidak dapat dibatalkan.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="flex gap-2 justify-end">
                          <AlertDialogCancel disabled={savingFacility}>Batal</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={deleteFacility}
                            disabled={savingFacility}
                            className="bg-destructive hover:bg-destructive/90"
                          >
                            {savingFacility ? 'Menghapus...' : 'Hapus'}
                          </AlertDialogAction>
                        </div>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Images Management for selected listing */}
      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardHeader className="px-4 sm:px-6 py-4 sm:py-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Settings2 className="text-primary w-4 h-4 sm:w-5 sm:h-5" />
                <div>
                  <CardTitle className="text-base sm:text-lg md:text-xl">Manajemen Gambar</CardTitle>
                  <CardDescription className="text-xs sm:text-sm mt-0.5">Unggah dan lihat gambar untuk listing terpilih</CardDescription>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                <select 
                  value={selected ?? ''} 
                  onChange={(e) => setSelected(Number(e.target.value))} 
                  className="h-8 sm:h-9 rounded-md border bg-transparent px-3 text-xs sm:text-sm w-full sm:w-auto"
                >
                  {(Array.isArray(listings) ? listings : []).map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="bg-transparent h-8 sm:h-9 text-xs sm:text-sm w-full sm:w-auto" 
                  onClick={loadImages}
                >
                  Muat Ulang
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            <div className="mb-6 p-4 border-2 border-dashed rounded-xl bg-muted/20">
              <form id="image-form" action={uploadImage} className="space-y-4">
                <div className="flex flex-col md:flex-row gap-4">
                  {/* Preview Section */}
                  <div className="flex-shrink-0">
                    <label className="text-xs sm:text-sm font-medium text-muted-foreground block mb-2">Preview</label>
                    <div className="w-full md:w-40 h-40 border-2 border-dashed rounded-lg overflow-hidden bg-muted/30 flex items-center justify-center">
                      {imagePreview ? (
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-center text-muted-foreground p-4">
                          <Settings2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                          <p className="text-xs">Belum ada gambar</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* File Input & Button Section */}
                  <div className="flex-1 space-y-3">
                    <div className="space-y-2">
                      <label className="text-xs sm:text-sm font-medium text-muted-foreground">Pilih Gambar</label>
                      <div className="relative">
                        <input
                          id="file-input"
                          name="image"
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                          required
                        />
                        <label
                          htmlFor="file-input"
                          className="flex items-center justify-center gap-2 w-full h-10 px-4 border-2 border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors bg-background"
                        >
                          <Plus size={16} />
                          <span className="text-sm font-medium">
                            {selectedFile ? selectedFile.name : 'Pilih File Gambar'}
                          </span>
                        </label>
                      </div>
                      <p className="text-xs text-muted-foreground">Format: JPG, PNG, GIF (Max 5MB)</p>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        type="submit" 
                        size="sm" 
                        className="flex-1 h-10 text-sm"
                        disabled={!selectedFile}
                      >
                        <Plus size={16} className="mr-2" />
                        Unggah Gambar
                      </Button>
                      {selectedFile && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-10"
                          onClick={() => {
                            setImagePreview(null)
                            setSelectedFile(null)
                            ;(document.getElementById('file-input') as HTMLInputElement).value = ''
                          }}
                        >
                          Batal
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </form>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Gambar yang Sudah Diunggah</h3>
              {loadingImages && <div className="text-xs sm:text-sm text-muted-foreground">Memuat gambar...</div>}
              {!loadingImages && images.length === 0 && <div className="text-xs sm:text-sm text-muted-foreground">Belum ada gambar.</div>}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3">
                {images.map(img => (
                  <div key={img.id} className="relative rounded-md overflow-hidden border aspect-square">
                    <img 
                      src={(img as any).url || img.file || '/images/no-image.png'} 
                      alt={`img-${img.id}`} 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
      </motion.div>
    </>
  )
}
