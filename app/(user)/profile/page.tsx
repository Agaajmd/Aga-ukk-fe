"use client"

import { useEffect, useState } from "react"
import type React from "react"
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useToast } from "@/components/ui/enhanced-toast"
import { useAuth } from "@/lib/context/auth-context"
import { KosApi, AuthApi, BookingApi } from "@/lib/api"
import { Edit2, Loader2, CheckCircle, Mail, Phone, MapPin, User } from "lucide-react"
import type { BookingItem } from "@/lib/api/types"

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

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const toast = useToast()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })
  
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoadingProfile, setIsLoadingProfile] = useState(true)
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    password: "",
  })
  const [applications, setApplications] = useState<BookingItem[]>([])
  const [savedDetails, setSavedDetails] = useState<Record<number, { name: string; address: string; price: number }>>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newData = {
      ...formData,
      [e.target.name]: e.target.value,
    }
    console.log('[Profile] Field changed:', e.target.name, '=', e.target.value)
    setFormData(newData)
  }

  // Debug: Log formData setiap berubah
  useEffect(() => {
    console.log('[Profile] 📋 FormData changed:', formData)
  }, [formData])

  const handleDownloadInvoice = async (bookingId: number, thermal: boolean = false) => {
    try {
      console.log('[Invoice] Fetching invoice for booking:', bookingId, 'thermal:', thermal)
      const response = await BookingApi.getInvoice(bookingId)
      console.log('[Invoice] Response:', response)
      
      if (!response?.invoice) {
        toast.error('Invoice tidak tersedia')
        return
      }
      
      const { invoice } = response
      
      // Create professional invoice HTML (same as history page)
      const invoiceHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Invoice ${invoice.invoiceNumber}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; padding: 40px; background: #f5f5f5; }
    .invoice { max-width: 800px; margin: 0 auto; background: white; padding: 40px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { text-align: center; border-bottom: 3px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
    .header h1 { font-size: 32px; margin-bottom: 10px; }
    .invoice-info { display: flex; justify-content: space-between; margin-bottom: 30px; }
    .info-block h3 { font-size: 14px; color: #666; margin-bottom: 8px; }
    .info-block p { font-size: 16px; margin: 4px 0; }
    .section { margin-bottom: 30px; }
    .section h2 { font-size: 18px; border-bottom: 2px solid #eee; padding-bottom: 10px; margin-bottom: 15px; }
    .detail-row { display: flex; padding: 10px 0; border-bottom: 1px solid #eee; }
    .detail-label { flex: 1; color: #666; }
    .detail-value { flex: 2; font-weight: 500; }
    .pricing-table { width: 100%; margin-top: 20px; }
    .pricing-row { display: flex; justify-content: space-between; padding: 12px 0; }
    .pricing-row.total { border-top: 2px solid #333; margin-top: 10px; font-size: 20px; font-weight: bold; }
    .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 14px; }
    .status { display: inline-block; padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: bold; }
    .status.unpaid { background: #fee; color: #c33; }
  </style>
</head>
<body>
  <div class="invoice">
    <div class="header">
      <h1>INVOICE</h1>
      <p style="font-size: 18px; color: #666;">${invoice.invoiceNumber}</p>
    </div>

    <div class="invoice-info">
      <div class="info-block">
        <h3>TANGGAL INVOICE</h3>
        <p>${new Date(invoice.invoiceDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        <h3 style="margin-top: 15px;">JATUH TEMPO</h3>
        <p>${new Date(invoice.dueDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        <p style="margin-top: 10px;"><span class="status ${invoice.status.toLowerCase()}">${invoice.status}</span></p>
      </div>
      <div class="info-block" style="text-align: right;">
        <h3>PEMILIK KOS</h3>
        <p><strong>${invoice.kos.owner.name}</strong></p>
        <p>${invoice.kos.owner.email}</p>
        <p>${invoice.kos.owner.phone}</p>
      </div>
    </div>

    <div class="section">
      <h2>Informasi Penyewa</h2>
      <div class="detail-row">
        <div class="detail-label">Nama</div>
        <div class="detail-value">${invoice.tenant.name}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">Email</div>
        <div class="detail-value">${invoice.tenant.email}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">Telepon</div>
        <div class="detail-value">${invoice.tenant.phone}</div>
      </div>
    </div>

    <div class="section">
      <h2>Detail Kos</h2>
      <div class="detail-row">
        <div class="detail-label">Nama Kos</div>
        <div class="detail-value"><strong>${invoice.kos.name}</strong></div>
      </div>
      <div class="detail-row">
        <div class="detail-label">Alamat</div>
        <div class="detail-value">${invoice.kos.address}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">Harga per Bulan</div>
        <div class="detail-value">${invoice.kos.price_per_month}</div>
      </div>
    </div>

    <div class="section">
      <h2>Periode Sewa</h2>
      <div class="detail-row">
        <div class="detail-label">Tanggal Mulai</div>
        <div class="detail-value">${new Date(invoice.booking.start_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">Tanggal Selesai</div>
        <div class="detail-value">${new Date(invoice.booking.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">Durasi</div>
        <div class="detail-value">${invoice.booking.duration.days} hari (${invoice.booking.duration.months} bulan)</div>
      </div>
    </div>

    <div class="section">
      <h2>Rincian Pembayaran</h2>
      <div class="pricing-table">
        <div class="pricing-row">
          <div>Harga Sewa (${invoice.pricing.duration_months} bulan × ${invoice.pricing.price_per_month})</div>
          <div><strong>${invoice.pricing.subtotal}</strong></div>
        </div>
        <div class="pricing-row">
          <div>Biaya Admin</div>
          <div>${invoice.pricing.admin_fee}</div>
        </div>
        <div class="pricing-row total">
          <div>TOTAL</div>
          <div>${invoice.pricing.total}</div>
        </div>
      </div>
    </div>

    <div class="footer">
      <p>Terima kasih atas kepercayaan Anda!</p>
      <p style="margin-top: 10px;">Invoice ini digenerate secara otomatis pada ${new Date().toLocaleString('id-ID')}</p>
    </div>
  </div>
</body>
</html>
      `.trim()
      
      // Create thermal print HTML (58mm/80mm thermal paper)
      const thermalHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Invoice ${invoice.invoiceNumber}</title>
  <style>
    @media print {
      @page { margin: 0; size: 58mm auto; }
      body { margin: 0; padding: 0; }
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Courier New', monospace; 
      width: 58mm; 
      padding: 2mm; 
      font-size: 10px; 
      line-height: 1.4; 
    }
    .center { text-align: center; }
    .bold { font-weight: bold; }
    .divider { border-top: 1px dashed #000; margin: 3mm 0; }
    .row { display: flex; justify-content: space-between; margin: 1mm 0; }
    .header { margin-bottom: 3mm; }
    .section { margin: 3mm 0; }
    h1 { font-size: 14px; margin: 2mm 0; }
    h2 { font-size: 11px; margin: 2mm 0; }
  </style>
</head>
<body>
  <div class="header center">
    <h1 class="bold">INVOICE</h1>
    <div>${invoice.invoiceNumber}</div>
    <div>${new Date(invoice.invoiceDate).toLocaleDateString('id-ID')}</div>
  </div>
  
  <div class="divider"></div>
  
  <div class="section">
    <div class="bold">PENYEWA</div>
    <div>${invoice.tenant.name}</div>
    <div>${invoice.tenant.phone}</div>
  </div>
  
  <div class="divider"></div>
  
  <div class="section">
    <div class="bold">KOS</div>
    <div>${invoice.kos.name}</div>
    <div>${invoice.kos.address.substring(0, 35)}${invoice.kos.address.length > 35 ? '...' : ''}</div>
  </div>
  
  <div class="divider"></div>
  
  <div class="section">
    <div class="bold">PERIODE</div>
    <div class="row">
      <span>Mulai:</span>
      <span>${new Date(invoice.booking.start_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}</span>
    </div>
    <div class="row">
      <span>Selesai:</span>
      <span>${new Date(invoice.booking.end_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}</span>
    </div>
    <div class="row">
      <span>Durasi:</span>
      <span>${invoice.booking.duration.months} bulan</span>
    </div>
  </div>
  
  <div class="divider"></div>
  
  <div class="section">
    <div class="bold">RINCIAN</div>
    <div class="row">
      <span>Sewa ${invoice.pricing.duration_months}x</span>
      <span>${invoice.pricing.price_per_month}</span>
    </div>
    <div class="row">
      <span>Subtotal</span>
      <span>${invoice.pricing.subtotal}</span>
    </div>
    <div class="row">
      <span>Admin</span>
      <span>${invoice.pricing.admin_fee}</span>
    </div>
    <div class="divider"></div>
    <div class="row bold">
      <span>TOTAL</span>
      <span>${invoice.pricing.total}</span>
    </div>
  </div>
  
  <div class="divider"></div>
  
  <div class="section center">
    <div>Status: ${invoice.status}</div>
    <div style="margin-top: 2mm;">Terima Kasih!</div>
    <div style="font-size: 8px; margin-top: 2mm;">${new Date().toLocaleString('id-ID')}</div>
  </div>
</body>
</html>
      `.trim()
      
      // Choose which HTML to use
      const htmlToUse = thermal ? thermalHTML : invoiceHTML
      
      // Open in new window for print
      const printWindow = window.open('', '_blank')
      if (printWindow) {
        printWindow.document.write(htmlToUse)
        printWindow.document.close()
        toast.success(thermal ? 'Invoice thermal berhasil dibuka!' : 'Invoice berhasil dibuka!')
      } else {
        // Fallback: download as HTML
        const blob = new Blob([htmlToUse], { type: 'text/html' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `invoice-${invoice.invoiceNumber}${thermal ? '-thermal' : ''}.html`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        toast.success('Invoice berhasil diunduh!')
      }
      
    } catch (error: any) {
      console.error('[Invoice] Error:', error)
      toast.error(error?.message || 'Gagal mengunduh invoice')
    }
  }

  // Sync formData dengan user context - always keep updated
  useEffect(() => {
    if (user) {
      console.log('[Profile] ===== SYNCING FORM DATA =====')
      console.log('[Profile] Current user object:', user)
      console.log('[Profile] user.name:', user.name)
      console.log('[Profile] user.email:', user.email)
      console.log('[Profile] user.phone:', user.phone)
      
      const newFormData = {
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        password: "",
      }
      console.log('[Profile] Setting formData to:', newFormData)
      setFormData(newFormData)
      console.log('[Profile] ===== SYNC COMPLETE =====')
    } else {
      console.log('[Profile] No user, skipping sync')
    }
  }, [user])

  // Load profile from backend
  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.id) return
      setIsLoadingProfile(true)
      try {
        console.log('[Profile] Loading profile from backend')
        // Try to refresh from backend if needed
        try {
          const { user: profileUser } = await AuthApi.getProfile()
          if (profileUser) {
            console.log('[Profile] Profile refreshed from backend:', profileUser)
            // Update form data with fresh data
            setFormData({
              name: profileUser.name || "",
              email: profileUser.email || "",
              phone: profileUser.phone || "",
              password: "",
            })
          }
        } catch (error) {
          console.warn('[Profile] Could not refresh from backend, using cached data:', error)
          // Not critical - we already have user data from context
        }
      } catch (error) {
        console.error('[Profile] Error loading profile:', error)
      } finally {
        setIsLoadingProfile(false)
      }
    }
    loadProfile()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  useEffect(() => {
    const load = async () => {
      try {
        console.log('[Profile] Loading bookings')
        const { data: bookings } = await BookingApi.myBookings()
        console.log('[Profile] Bookings loaded:', bookings)
        setApplications(bookings || [])
      } catch (error) {
        console.error('[Profile] Error loading bookings:', error)
      }
    }
    if (user?.id) load()
  }, [user?.id])

  // Load minimal kos info for saved kos ids
  useEffect(() => {
    const run = async () => {
      const ids = user?.savedKos || []
      if (ids.length === 0) { setSavedDetails({}); return }
      
      const results: Record<number, { name: string; address: string; price: number }> = {}
      
      // Load kos details with timeout protection
      const loadPromises = ids.map(async (id) => {
        try {
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Timeout')), 5000)
          )
          
          const loadPromise = KosApi.getKos(id)
          const { data } = await Promise.race([loadPromise, timeoutPromise]) as any
          
          if (data) {
            results[id] = { name: data.name, address: data.address, price: data.price_per_month }
          }
        } catch (error) {
          // Silently ignore if kos not found or timeout
          console.log(`[Profile] Kos #${id} skipped:`, error instanceof Error ? error.message : 'error')
        }
      })
      
      await Promise.all(loadPromises)
      setSavedDetails(results)
    }
    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.savedKos])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      toast.error('Nama tidak boleh kosong')
      return
    }
    
    if (!formData.email.trim()) {
      toast.error('Email tidak boleh kosong')
      return
    }
    
    setIsSaving(true)
    try {
      console.log('[Profile] Updating profile:', formData)
      
      // Prepare update data - only send password if it's filled
      const updateData: any = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      }
      
      if (formData.password.trim()) {
        updateData.password = formData.password
      }
      
      console.log('[Profile] Calling AuthApi.updateProfile...')
      const result = await AuthApi.updateProfile(updateData)
      console.log('[Profile] Update result:', result)
      
      const { message, user: updatedUser } = result
      console.log('[Profile] Message:', message)
      console.log('[Profile] Updated user:', updatedUser)
      
      if (updatedUser) {
        console.log('[Profile] Updating user in context with:', updatedUser)
        updateUser({
          name: updatedUser.name,
          email: updatedUser.email,
          phone: updatedUser.phone,
          role: updatedUser.role,
        })
      } else {
        console.warn('[Profile] No user data returned from API')
      }
      
      toast.success(message || 'Profil berhasil diperbarui')
      setIsEditing(false)
      
      // Clear password field
      setFormData(prev => ({ ...prev, password: "" }))
    } catch (error: any) {
      console.error('[Profile] Error updating profile:', error)
      console.error('[Profile] Error details:', {
        message: error?.message,
        status: error?.status,
        data: error?.data
      })
      toast.error(error?.message || 'Gagal memperbarui profil')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoadingProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          <div className="space-y-6">
            {/* Header Skeleton */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="h-12 w-48 bg-muted/50 animate-pulse rounded-lg"
            />
            
            {/* Profile Card Skeleton */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card rounded-xl border border-border/50 p-6"
            >
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 rounded-full bg-muted/50 animate-pulse" />
                <div className="flex-1 space-y-3">
                  <div className="h-8 w-48 bg-muted/50 animate-pulse rounded-lg" />
                  <div className="h-5 w-64 bg-muted/50 animate-pulse rounded-lg" />
                  <div className="h-5 w-56 bg-muted/50 animate-pulse rounded-lg" />
                </div>
              </div>
            </motion.div>
            
            {/* Stats Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="bg-card rounded-xl border border-border/50 p-6"
                >
                  <div className="h-12 w-24 bg-muted/50 animate-pulse rounded-lg mx-auto" />
                  <div className="h-4 w-32 bg-muted/50 animate-pulse rounded-lg mx-auto mt-4" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Smooth Scroll Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary/50 origin-left z-50"
        style={{ scaleX }}
      />
      
      <motion.div initial="hidden" animate="show" variants={container} className="space-y-8 py-8">
        {/* Profile Header */}
        <motion.div variants={item}>
          <Card className="border-border/50">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                <motion.div 
                  className="flex-1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="flex items-start gap-4">
                    <Avatar className="w-24 h-24 ring-2 ring-primary/20 ring-offset-2">
                      <AvatarImage src={user?.avatar} alt={user?.name} />
                      <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                        {user?.name ? user.name.charAt(0).toUpperCase() : <User className="w-10 h-10" />}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h1 className="text-2xl font-bold">{user?.name}</h1>
                      <p className="text-muted-foreground text-sm">{user?.email}</p>
                      <div className="flex gap-2 mt-4 text-sm flex-wrap">
                        <span className="px-3 py-1 bg-primary/10 text-primary rounded-full font-medium">
                          {user?.role === 'OWNER' ? '🏠 Pemilik Kos' : '👤 Pencari Kos'}
                        </span>
                        <span className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-xs">
                          Role: {user?.role || 'SOCIETY'}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
                <Button 
                  variant="outline" 
                  className="gap-2 bg-transparent" 
                  onClick={() => {
                    if (!isEditing) {
                      // Pre-fill form dengan data user saat mulai edit
                      console.log('[Profile] Edit button clicked, current user:', user)
                      console.log('[Profile] Setting formData to:', {
                        name: user?.name || "",
                        email: user?.email || "",
                        phone: user?.phone || "",
                      })
                      setFormData({
                        name: user?.name || "",
                        email: user?.email || "",
                        phone: user?.phone || "",
                        password: "",
                      })
                    }
                    setIsEditing(!isEditing)
                  }}
                  disabled={isLoadingProfile}
                >
                  <Edit2 size={16} />
                  {isEditing ? "Batal" : "Edit Profile"}
                </Button>
              </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Edit Profile Form */}
      <AnimatePresence mode="wait">
        {isEditing && (
          <motion.div 
            key="edit-form"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ 
              type: "spring", 
              stiffness: 300, 
              damping: 30,
              opacity: { duration: 0.2 }
            }}
          >
            <Card className="border-border/50 shadow-lg">
            <CardHeader className="bg-primary/5">
              <div>
                <CardTitle className="text-xl">✏️ Edit Profil</CardTitle>
                <CardDescription className="mt-1">Update informasi pribadi Anda</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {!user ? (
                <div className="space-y-4">
                  <div className="h-11 bg-muted/50 animate-pulse rounded-lg" />
                  <div className="h-11 bg-muted/50 animate-pulse rounded-lg" />
                  <div className="h-11 bg-muted/50 animate-pulse rounded-lg" />
                </div>
              ) : (
              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="grid md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-semibold flex items-center gap-2">
                      👤 Nama Lengkap
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input 
                      id="name" 
                      name="name" 
                      value={formData.name} 
                      onChange={handleChange}
                      disabled={isSaving}
                      placeholder="Masukkan nama lengkap"
                      className="h-11"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-semibold flex items-center gap-2">
                      📧 Email
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input 
                      id="email" 
                      name="email" 
                      type="email" 
                      value={formData.email} 
                      onChange={handleChange}
                      disabled={isSaving}
                      placeholder="email@example.com"
                      className="h-11"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-semibold flex items-center gap-2">
                    📱 Nomor Telepon
                  </Label>
                  <Input 
                    id="phone" 
                    name="phone" 
                    value={formData.phone} 
                    onChange={handleChange}
                    disabled={isSaving}
                    placeholder="08xxxxxxxxxx"
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-semibold flex items-center gap-2">
                    🔒 Password Baru
                    <Badge variant="secondary" className="text-xs ml-auto">Opsional</Badge>
                  </Label>
                  <Input 
                    id="password" 
                    name="password" 
                    type="password" 
                    placeholder="Kosongkan jika tidak ingin mengubah password"
                    value={formData.password} 
                    onChange={handleChange}
                    disabled={isSaving}
                    className="h-11"
                  />
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    💡 Kosongkan field ini jika tidak ingin mengubah password
                  </p>
                </div>

                <div className="flex gap-3 pt-4 border-t">
                  <Button 
                    type="button"
                    variant="outline" 
                    className="flex-1 h-11" 
                    onClick={() => {
                      setIsEditing(false)
                      setFormData({
                        name: user?.name || "",
                        email: user?.email || "",
                        phone: user?.phone || "",
                        password: ""
                      })
                    }}
                    disabled={isSaving}
                  >
                    Batal
                  </Button>
                  <Button 
                    type="submit" 
                    className="flex-1 h-11 gap-2" 
                    disabled={isSaving}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Menyimpan...
                      </>
                    ) : (
                      <>
                        <CheckCircle size={16} />
                        Simpan Perubahan
                      </>
                    )}
                  </Button>
                </div>
              </form>
              )}
            </CardContent>
          </Card>
        </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Stats */}
      <motion.div variants={container} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          variants={item}
          whileHover={{ scale: 1.02, y: -5 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <Card className="border-border/50 hover:border-primary/50 transition-colors duration-300">
            <CardContent className="pt-6 text-center">
              <motion.div 
                className="text-3xl font-bold text-primary"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, delay: 0.3 }}
              >
                {user?.savedKos?.length ?? 0}
              </motion.div>
              <p className="text-sm text-muted-foreground mt-2">Kos Disimpan</p>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div 
          variants={item}
          whileHover={{ scale: 1.02, y: -5 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <Card className="border-border/50 hover:border-primary/50 transition-colors duration-300">
            <CardContent className="pt-6 text-center">
              <motion.div 
                className="text-3xl font-bold text-primary"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, delay: 0.4 }}
              >
                {applications.filter(a => a.status === 'PENDING').length}
              </motion.div>
              <p className="text-sm text-muted-foreground mt-2">Menunggu</p>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div 
          variants={item}
          whileHover={{ scale: 1.02, y: -5 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <Card className="border-border/50 hover:border-primary/50 transition-colors duration-300">
            <CardContent className="pt-6 text-center">
              <motion.div 
                className="text-3xl font-bold text-primary"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, delay: 0.5 }}
              >
                {applications.filter(a => a.status === 'ACCEPT' || a.status === 'ACCEPTED').length}
              </motion.div>
              <p className="text-sm text-muted-foreground mt-2">Diterima</p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Saved Kos */}
      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Kos Tersimpan</CardTitle>
                <CardDescription>Kos favorit Anda</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                Lihat Semua
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(user?.savedKos || []).filter((savedId) => savedDetails[savedId]).map((savedId) => {
                const detail = savedDetails[savedId]
                return (
                  <div key={savedId} className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{detail.name}</p>
                      <p className="text-xs text-muted-foreground">{detail.address}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">Rp{detail.price.toLocaleString('id-ID')}</p>
                      <Link href={`/kos/${savedId}`}>
                        <Button size="sm" variant="outline" className="mt-1">Lihat</Button>
                      </Link>
                    </div>
                  </div>
                )
              })}
              {(!user?.savedKos || user.savedKos.length === 0) && (
                <div className="text-sm text-muted-foreground text-center py-4">
                  Belum ada kos tersimpan.
                </div>
              )}
              {(user?.savedKos && user.savedKos.length > 0 && Object.keys(savedDetails).length === 0) && (
                <div className="text-sm text-muted-foreground text-center py-4">
                  Kos yang tersimpan tidak ditemukan atau tidak dapat dimuat.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Applications History */}
      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Riwayat Pengajuan Sewa</CardTitle>
            <CardDescription>
              Semua pengajuan yang pernah Anda kirim
              <span className="block text-xs text-muted-foreground mt-1">
                📊 Total: {applications.length} pengajuan
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {applications.map((a) => {
              const isAccepted = a.status === 'ACCEPT' || a.status === 'ACCEPTED'
              const isRejected = a.status === 'REJECT' || a.status === 'REJECTED'
              
              const statusColor = 
                isAccepted ? 'bg-green-500/10 text-green-600 border-green-500/20' :
                isRejected ? 'bg-red-500/10 text-red-600 border-red-500/20' :
                'bg-yellow-500/10 text-yellow-600 border-yellow-500/20'
              
              const statusText = 
                isAccepted ? 'Diterima' :
                isRejected ? 'Ditolak' :
                'Menunggu'
              
              return (
                <div key={a.id} className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 border border-border rounded-lg hover:border-primary/50 transition-colors">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <div className="font-medium text-base">Booking #{a.id}</div>
                      <Badge className={`${statusColor} border`}>
                        {statusText}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Kos ID: {a.kosId}
                    </div>
                    <div className="flex gap-4 text-xs text-muted-foreground">
                      <span>Mulai: {new Date(a.start_date).toLocaleDateString('id-ID')}</span>
                      <span>Selesai: {new Date(a.end_date).toLocaleDateString('id-ID')}</span>
                    </div>
                  </div>
                  {(a.status === 'ACCEPT' || a.status === 'ACCEPTED') && (
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="gap-2"
                        onClick={() => handleDownloadInvoice(a.id, false)}
                      >
                        Invoice
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="gap-2"
                        onClick={() => handleDownloadInvoice(a.id, true)}
                      >
                        Thermal
                      </Button>
                    </div>
                  )}
                </div>
              )
            })}
            {applications.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p className="mb-4">Belum ada pengajuan sewa.</p>
                <div className="flex gap-2 justify-center">
                  <Link href="/search">
                    <Button variant="outline" size="sm">Cari Kos</Button>
                  </Link>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={async () => {
                      try {
                        const { data: bookings } = await BookingApi.myBookings()
                        setApplications(bookings || [])
                        toast.success('Data diperbarui')
                      } catch (error) {
                        toast.error('Gagal memuat data')
                      }
                    }}
                  >
                    Refresh Data
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Contact Information */}
      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Informasi Kontak</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
              <Mail className="w-5 h-5 text-primary flex-shrink-0" />
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
              <Phone className="w-5 h-5 text-primary flex-shrink-0" />
              <div>
                <p className="text-sm text-muted-foreground">Telepon</p>
                <p className="font-medium">{user?.phone || "+62 812-345-6789"}</p>
              </div>
            </div>

          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
    </>
  )
}
