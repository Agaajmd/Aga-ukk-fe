"use client"

import { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Edit, Trash2, Settings2 } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/enhanced-toast"
import { KosApi } from "@/lib/api"
import type { FacilityItem, KosItem, Gender, KosImage } from "@/lib/api/types"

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
      const { data } = await KosApi.listFacilities(selected)
      setFacilities(data || [])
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

  // Facilities handlers within dashboard
  const createFacility = async (form: FormData) => {
    if (!selected) return
    const facility = String(form.get('facility') || '')
    try {
      await KosApi.addFacility(selected, facility)
      toast.success('Berhasil', 'Fasilitas ditambahkan')
      ;(document.getElementById('facility-form') as HTMLFormElement)?.reset()
      loadFacilities()
    } catch (e) {
      toast.error('Gagal', 'Gagal menambah fasilitas')
    }
  }
  const updateFacility = async (f: Facility, form: FormData) => {
    const facility = String(form.get('facility') || f.facility)
    try {
      await KosApi.updateFacility(f.id, facility)
      toast.success('Berhasil', 'Fasilitas diperbarui')
      loadFacilities()
    } catch (e) {
      toast.error('Gagal', 'Gagal memperbarui fasilitas')
    }
  }
  const deleteFacility = async (id: string) => {
    try {
      await KosApi.deleteFacility(Number(id))
      toast.success('Berhasil', 'Fasilitas dihapus')
      loadFacilities()
    } catch (e) {
      toast.error('Gagal', 'Gagal menghapus fasilitas')
    }
  }

  const uploadImage = async (form: FormData) => {
    if (!selected) return
    const file = (form.get('image') as File | null) || null
    if (!file || file.size === 0) {
      toast.error('Gagal', 'Pilih file gambar terlebih dahulu')
      return
    }
    try {
      await KosApi.uploadKosImage(selected, file)
      toast.success('Berhasil', 'Gambar diunggah')
      ;(document.getElementById('image-form') as HTMLFormElement)?.reset()
      loadImages()
    } catch (e: any) {
      toast.error('Gagal', e?.message || 'Gagal mengunggah gambar')
    }
  }
  
  // Defensive: ensure array to avoid runtime on stale builds
  const all = useMemo(() => (Array.isArray(listings) ? listings : []), [listings])

  return (
    <motion.div initial="hidden" animate="show" variants={container} className="space-y-8 py-8">
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">Dashboard Admin</h1>
          <p className="text-muted-foreground mt-2">Kelola listing aktif & tidak aktif dan fasilitasnya</p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus size={18}/> Tambah Kos</Button>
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
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Daftar Kos</CardTitle>
              <CardDescription>Semua kos milik anda</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {loading && <div className="text-sm text-muted-foreground">Memuat...</div>}
            {!loading && (all?.length ?? 0) === 0 && (
              <div className="text-sm text-muted-foreground">Belum ada kos.</div>
            )}
            <div className="space-y-4">
              {all.map(l => (
                <div key={l.id} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition">
                  <div className="flex-1">
                    <p className="font-medium">{l.name}</p>
                    <p className="text-xs text-muted-foreground">{l.address} • Rp {l.price_per_month.toLocaleString('id-ID')}/bulan</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Dialog open={!!editItem && editItem.id === l.id} onOpenChange={(o) => { if (!o) setEditItem(null); else setEditItem(l) }}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="icon"><Edit size={18}/></Button>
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
                        <Button variant="outline" size="icon"><Trash2 size={18} className="text-destructive"/></Button>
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
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings2 className="text-primary" />
              <div>
                <CardTitle>Manajemen Fasilitas</CardTitle>
                <CardDescription>Kelola fasilitas untuk listing terpilih</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select value={selected ?? ''} onChange={(e) => setSelected(Number(e.target.value))} className="h-9 rounded-md border bg-transparent px-3 text-sm">
                {(Array.isArray(listings) ? listings : []).map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              <Button variant="outline" className="bg-transparent" onClick={loadFacilities}>Muat Ulang</Button>
            </div>
          </CardHeader>
          <CardContent>
            <form id="facility-form" action={createFacility} className="grid md:grid-cols-3 gap-3 mb-4">
              <Input name="facility" placeholder="Nama fasilitas (WiFi)" required />
              <div />
              <Button type="submit">Tambah</Button>
            </form>
            {loadingFacilities && <div className="text-sm text-muted-foreground">Memuat fasilitas...</div>}
            {!loadingFacilities && facilities.length === 0 && <div className="text-sm text-muted-foreground">Belum ada fasilitas.</div>}
            <div className="space-y-3">
              {facilities.map(f => (
                <div key={f.id} className="p-3 border border-border rounded-xl flex items-center justify-between hover:bg-muted/40 transition">
                  <div>
                    <p className="font-medium">{f.facility}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">Edit</Button>
                      </DialogTrigger>
                      <DialogContent className="rounded-2xl">
                        <DialogHeader><DialogTitle>Edit Fasilitas</DialogTitle></DialogHeader>
                        <form action={(fd) => updateFacility(f, fd)} className="space-y-3">
                          <Input name="facility" defaultValue={f.facility} />
                          <Button type="submit" className="w-full">Simpan</Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm">Hapus</Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="rounded-2xl">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Hapus Fasilitas?</AlertDialogTitle>
                          <AlertDialogDescription>Tindakan ini tidak dapat dibatalkan.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="flex gap-2 justify-end">
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteFacility(String(f.id))}>Hapus</AlertDialogAction>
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

      {/* Images Management for selected listing */}
      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings2 className="text-primary" />
              <div>
                <CardTitle>Manajemen Gambar</CardTitle>
                <CardDescription>Unggah dan lihat gambar untuk listing terpilih</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select value={selected ?? ''} onChange={(e) => setSelected(Number(e.target.value))} className="h-9 rounded-md border bg-transparent px-3 text-sm">
                {(Array.isArray(listings) ? listings : []).map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              <Button variant="outline" className="bg-transparent" onClick={loadImages}>Muat Ulang</Button>
            </div>
          </CardHeader>
          <CardContent>
            <form id="image-form" action={uploadImage} className="grid md:grid-cols-3 gap-3 mb-4 items-center">
              <Input name="image" type="file" accept="image/*" required />
              <div />
              <Button type="submit">Unggah</Button>
            </form>
            {loadingImages && <div className="text-sm text-muted-foreground">Memuat gambar...</div>}
            {!loadingImages && images.length === 0 && <div className="text-sm text-muted-foreground">Belum ada gambar.</div>}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {images.map(img => (
                <div key={img.id} className="relative rounded-md overflow-hidden border">
                  <img src={img.file || '/placeholder.svg'} alt={`img-${img.id}`} className="w-full h-24 object-cover" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
