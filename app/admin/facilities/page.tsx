"use client"

import { useEffect, useState } from "react"
import { motion, useScroll, useSpring } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/enhanced-toast"
import { Plus, Edit, Trash2, Wifi, Tv, AirVent, Droplet, Utensils, Car, Loader2, Package } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { getToken } from "@/lib/auth/token"

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

interface Facility {
  id: number
  facility: string
  kosId: number
}

interface KosOption {
  id: number
  name: string
  address: string
}

const facilityIcons: Record<string, any> = {
  wifi: Wifi,
  tv: Tv,
  ac: AirVent,
  air: Droplet,
  dapur: Utensils,
  parkir: Car,
  default: Package
}

export default function AdminFacilitiesPage() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })
  
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [kosList, setKosList] = useState<KosOption[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedKosId, setSelectedKosId] = useState<number | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [editItem, setEditItem] = useState<Facility | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [formData, setFormData] = useState({ name: '', kos_id: '' })
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'

  // Load kos list
  useEffect(() => {
    loadKosList()
  }, [])

  // Load facilities when kos selected
  useEffect(() => {
    if (selectedKosId) {
      loadFacilities(selectedKosId)
    }
  }, [selectedKosId])

  const loadKosList = async () => {
    try {
      const token = getToken()
      
      if (!token) {
        toast.error('Error', 'Token tidak ditemukan. Silakan login kembali.')
        return
      }

      const response = await fetch(`${API_BASE}/kos`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.status === 401) {
        toast.error('Unauthorized', 'Token expired. Silakan login kembali.')
        return
      }

      const data = await response.json()
      setKosList(data.data || [])
      
      // Auto select first kos
      if (data.data && data.data.length > 0) {
        setSelectedKosId(data.data[0].id)
      }
    } catch (error) {
      console.error('[Facilities] Error loading kos list:', error)
      toast.error('Gagal memuat daftar kos')
    }
  }

  const loadFacilities = async (kosId: number) => {
    setLoading(true)
    try {
      // GET /kos-facility/:kosId - No auth required
      console.log('[Facilities] Fetching facilities for kos:', kosId)
      const response = await fetch(`${API_BASE}/kos-facility/${kosId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('[Facilities] Error response:', errorData)
        throw new Error(errorData.message || 'Failed to fetch facilities')
      }
      
      const data = await response.json()
      console.log('[Facilities] Raw result:', data)
      console.log('[Facilities] Result type:', typeof data)
      console.log('[Facilities] Is array?', Array.isArray(data))
      console.log('[Facilities] Has data?', data?.data)
      console.log('[Facilities] Has facilities?', data?.facilities)
      
      // Handle multiple possible response formats
      let facilitiesData: any[] = []
      
      if (Array.isArray(data)) {
        facilitiesData = data
        console.log('[Facilities] Format: Direct array')
      } else if (Array.isArray(data?.data)) {
        facilitiesData = data.data
        console.log('[Facilities] Format: Wrapped in data')
      } else if (Array.isArray(data?.facilities)) {
        facilitiesData = data.facilities
        console.log('[Facilities] Format: Wrapped in facilities')
      } else if (data && typeof data === 'object') {
        facilitiesData = [data]
        console.log('[Facilities] Format: Single object')
      }
      
      console.log('[Facilities] Processed facilities:', facilitiesData)
      console.log('[Facilities] Facilities count:', facilitiesData.length)
      
      setFacilities(facilitiesData)
    } catch (error: any) {
      console.error('[Facilities] Error loading facilities:', error)
      toast.error('Gagal memuat fasilitas', error.message)
      setFacilities([])
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async () => {
    if (!formData.name.trim()) {
      toast.error('Nama fasilitas harus diisi')
      return
    }
    
    if (!selectedKosId) {
      toast.error('Pilih kos terlebih dahulu')
      return
    }

    setSaving(true)
    try {
      const token = getToken()
      
      if (!token) {
        toast.error('Error', 'Token tidak ditemukan. Silakan login kembali.')
        return
      }

      console.log('[Facilities] Creating facility:', { kosId: selectedKosId, facility: formData.name })
      const response = await fetch(`${API_BASE}/kos-facility`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          kosId: selectedKosId,
          facility: formData.name
        })
      })

      console.log('[Facilities] Create response status:', response.status)

      if (response.status === 401) {
        toast.error('Unauthorized', 'Token expired. Silakan login kembali.')
        return
      }

      const result = await response.json().catch(() => ({}))
      
      if (!response.ok) {
        console.error('[Facilities] Error response:', result)
        throw new Error(result.message || 'Gagal menambah fasilitas')
      }

      console.log('[Facilities] Facility created:', result)
      toast.success('Fasilitas berhasil ditambahkan')
      setAddOpen(false)
      setFormData({ name: '', kos_id: '' })
      loadFacilities(selectedKosId)
    } catch (error: any) {
      console.error('[Facilities] Error adding:', error)
      toast.error(error.message || 'Gagal menambah fasilitas')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = async () => {
    if (!editItem) return
    if (!formData.name.trim()) {
      toast.error('Nama fasilitas harus diisi')
      return
    }

    setSaving(true)
    try {
      const token = getToken()
      
      if (!token) {
        toast.error('Error', 'Token tidak ditemukan. Silakan login kembali.')
        return
      }

      console.log('[Facilities] Updating facility:', editItem.id)
      const response = await fetch(`${API_BASE}/kos-facility/${editItem.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          facility: formData.name
        })
      })

      console.log('[Facilities] Update response status:', response.status)

      if (response.status === 401) {
        toast.error('Unauthorized', 'Token expired. Silakan login kembali.')
        return
      }

      const result = await response.json().catch(() => ({}))
      
      if (!response.ok) {
        console.error('[Facilities] Error response:', result)
        throw new Error(result.message || 'Gagal mengupdate fasilitas')
      }

      console.log('[Facilities] Facility updated:', result)
      toast.success('Fasilitas berhasil diupdate')
      setEditItem(null)
      setFormData({ name: '', kos_id: '' })
      if (selectedKosId) loadFacilities(selectedKosId)
    } catch (error: any) {
      console.error('[Facilities] Error updating:', error)
      toast.error(error.message || 'Gagal mengupdate fasilitas')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return

    setSaving(true)
    try {
      const token = getToken()
      
      if (!token) {
        toast.error('Error', 'Token tidak ditemukan. Silakan login kembali.')
        return
      }

      console.log('[Facilities] Deleting facility:', deleteId)
      const response = await fetch(`${API_BASE}/kos-facility/${deleteId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      console.log('[Facilities] Delete response status:', response.status)

      if (response.status === 401) {
        toast.error('Unauthorized', 'Token expired. Silakan login kembali.')
        return
      }

      if (!response.ok) {
        const result = await response.json().catch(() => ({}))
        console.error('[Facilities] Error response:', result)
        throw new Error(result.message || 'Gagal menghapus fasilitas')
      }

      console.log('[Facilities] Facility deleted')
      toast.success('Fasilitas berhasil dihapus')
      setDeleteId(null)
      if (selectedKosId) loadFacilities(selectedKosId)
    } catch (error: any) {
      console.error('[Facilities] Error deleting:', error)
      toast.error(error.message || 'Gagal menghapus fasilitas')
    } finally {
      setSaving(false)
    }
  }

  const getFacilityIcon = (name: string) => {
    const lowerName = name.toLowerCase()
    for (const key in facilityIcons) {
      if (lowerName.includes(key)) {
        return facilityIcons[key]
      }
    }
    return facilityIcons.default
  }

  const selectedKos = kosList.find(k => k.id === selectedKosId)

  return (
    <>
      {/* Smooth Scroll Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary/50 origin-left z-50"
        style={{ scaleX }}
      />
      
      <motion.div 
        initial="hidden" 
        animate="show" 
        variants={container} 
        className="space-y-8 py-8"
      >
        {/* Header */}
        <motion.div variants={item} className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold">Manajemen Fasilitas</h1>
            <p className="text-muted-foreground mt-2">Kelola fasilitas untuk setiap kos</p>
          </div>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button 
                className="gap-2" 
                disabled={!selectedKosId}
                onClick={() => setFormData({ name: '', kos_id: selectedKosId?.toString() || '' })}
              >
                <Plus size={18} />
                Tambah Fasilitas
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Tambah Fasilitas</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Fasilitas</Label>
                  <Input
                    id="name"
                    placeholder="Contoh: WiFi, AC, TV, dll"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={saving}
                  />
                </div>
                <div className="text-sm text-muted-foreground">
                  Kos: <strong>{selectedKos?.name}</strong>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddOpen(false)} disabled={saving}>
                  Batal
                </Button>
                <Button onClick={handleAdd} disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    'Simpan'
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </motion.div>

        {/* Kos Selector */}
        <motion.div variants={item}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Pilih Kos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {kosList.map((kos) => (
                  <button
                    key={kos.id}
                    onClick={() => setSelectedKosId(kos.id)}
                    className={`p-4 rounded-lg border-2 text-left transition-all ${
                      selectedKosId === kos.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="font-semibold text-sm mb-1">{kos.name}</div>
                    <div className="text-xs text-muted-foreground truncate">{kos.address}</div>
                  </button>
                ))}
              </div>
              {kosList.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Belum ada kos. Silakan tambahkan kos terlebih dahulu.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Facilities List */}
        {selectedKosId && (
          <motion.div variants={item}>
            <Card>
              <CardHeader>
                <CardTitle>Fasilitas - {selectedKos?.name}</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : facilities.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="font-medium">Belum ada fasilitas</p>
                    <p className="text-sm mt-1">Klik tombol "Tambah Fasilitas" untuk menambahkan</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {facilities.map((facility) => {
                      const Icon = getFacilityIcon(facility.facility)
                      return (
                        <motion.div
                          key={facility.id}
                          whileHover={{ scale: 1.02, y: -2 }}
                          transition={{ type: "spring", stiffness: 300 }}
                        >
                          <Card className="border-border/50 hover:border-primary/50 transition-colors">
                            <CardContent className="pt-6">
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3 flex-1">
                                  <div className="p-2 bg-primary/10 rounded-lg">
                                    <Icon className="w-5 h-5 text-primary" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-semibold truncate">{facility.facility}</p>
                                    <p className="text-xs text-muted-foreground">ID: {facility.id}</p>
                                  </div>
                                </div>
                                <div className="flex gap-1">
                                  <Dialog 
                                    open={editItem?.id === facility.id} 
                                    onOpenChange={(open) => {
                                      if (open) {
                                        setEditItem(facility)
                                        setFormData({ name: facility.facility, kos_id: facility.kosId.toString() })
                                      } else {
                                        setEditItem(null)
                                        setFormData({ name: '', kos_id: '' })
                                      }
                                    }}
                                  >
                                    <DialogTrigger asChild>
                                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                        <Edit className="w-4 h-4" />
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-md">
                                      <DialogHeader>
                                        <DialogTitle>Edit Fasilitas</DialogTitle>
                                      </DialogHeader>
                                      <div className="space-y-4 py-4">
                                        <div className="space-y-2">
                                          <Label htmlFor="edit-name">Nama Fasilitas</Label>
                                          <Input
                                            id="edit-name"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            disabled={saving}
                                          />
                                        </div>
                                      </div>
                                      <DialogFooter>
                                        <Button 
                                          variant="outline" 
                                          onClick={() => {
                                            setEditItem(null)
                                            setFormData({ name: '', kos_id: '' })
                                          }}
                                          disabled={saving}
                                        >
                                          Batal
                                        </Button>
                                        <Button onClick={handleEdit} disabled={saving}>
                                          {saving ? (
                                            <>
                                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                              Menyimpan...
                                            </>
                                          ) : (
                                            'Update'
                                          )}
                                        </Button>
                                      </DialogFooter>
                                    </DialogContent>
                                  </Dialog>

                                  <AlertDialog 
                                    open={deleteId === facility.id} 
                                    onOpenChange={(open) => setDeleteId(open ? facility.id : null)}
                                  >
                                    <AlertDialogTrigger asChild>
                                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive hover:text-destructive">
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>Hapus Fasilitas?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Apakah Anda yakin ingin menghapus fasilitas <strong>{facility.facility}</strong>?
                                          Tindakan ini tidak dapat dibatalkan.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel disabled={saving}>Batal</AlertDialogCancel>
                                        <AlertDialogAction 
                                          onClick={handleDelete}
                                          disabled={saving}
                                          className="bg-destructive hover:bg-destructive/90"
                                        >
                                          {saving ? (
                                            <>
                                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                              Menghapus...
                                            </>
                                          ) : (
                                            'Hapus'
                                          )}
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {!selectedKosId && !loading && (
          <motion.div variants={item}>
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Package className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">Pilih Kos</p>
                <p className="text-sm mt-2">Pilih kos terlebih dahulu untuk melihat dan mengelola fasilitasnya</p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </>
  )
}
