"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/enhanced-toast"
import { BookingApi, KosApi } from "@/lib/api"
import type { BookingItem, BookingStatus } from "@/lib/api/types"
import { MapPin, Calendar, User, CheckCircle, XCircle, Clock } from "lucide-react"

type Application = BookingItem

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
}

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 },
}

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<BookingItem[]>([])
  const [loading, setLoading] = useState(true)
  const [kosDetails, setKosDetails] = useState<Record<number, any>>({})
  const toast = useToast()

  const load = async () => {
    try {
      setLoading(true)
      console.log('[Applications] Loading owner bookings...')
      const { data } = await BookingApi.ownerBookings()
      console.log('[Applications] Owner bookings response:', data)
      const bookings = data || []
      console.log('[Applications] Total bookings:', bookings.length)
      setApplications(bookings)
      
      // Load kos details for each booking
      const details: Record<number, any> = {}
      for (const booking of bookings) {
        console.log('[Applications] Loading kos details for kosId:', booking.kosId)
        try {
          const { data: kosData } = await KosApi.getKos(booking.kosId)
          console.log('[Applications] Kos data loaded:', kosData)
          if (kosData) {
            details[booking.kosId] = kosData
          }
        } catch (e) {
          console.error(`[Applications] Failed to load kos ${booking.kosId}:`, e)
        }
      }
      setKosDetails(details)
      console.log('[Applications] All kos details loaded:', details)
    } catch (error) {
      console.error('[Applications] Error loading:', error)
      toast.error('Gagal memuat data pengajuan')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const setStatus = async (id: number, status: BookingStatus) => {
    try {
      console.log('[Applications] Updating status:', { id, status })
      const result = await BookingApi.updateBookingStatus(id, status)
      console.log('[Applications] Status update result:', result)
      
      const statusText = 
        (status === 'ACCEPT' || status === 'ACCEPTED') ? 'diterima' : 
        (status === 'REJECT' || status === 'REJECTED') ? 'ditolak' : 'diperbarui'
      
      toast.success(result.message || `Pengajuan berhasil ${statusText}`)
      await load() // Reload data
    } catch (e: any) {
      console.error('[Applications] Error updating status:', e)
      const errorMsg = e?.message || 'Gagal memperbarui status pengajuan'
      toast.error(errorMsg)
    }
  }

  return (
    <motion.div initial="hidden" animate="show" variants={container} className="space-y-6 py-8">
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Pengajuan Sewa Kos</h1>
          <p className="text-muted-foreground mt-1">Kelola semua pengajuan sewa dari penyewa</p>
          {!loading && (
            <p className="text-xs text-muted-foreground mt-2">
              📊 Total pengajuan: {applications.length} | Endpoint: GET /booking/kos
            </p>
          )}
        </div>
        <Button onClick={load} variant="outline" disabled={loading}>
          {loading ? 'Memuat...' : 'Refresh'}
        </Button>
      </motion.div>

      {loading && (
        <div className="flex justify-center py-12">
          <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      )}

      {!loading && (
        <>
          {/* Statistics Cards */}
          <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center">
                    <Clock size={24} className="text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">
                      {applications.filter(a => a.status === 'PENDING').length}
                    </div>
                    <div className="text-xs text-yellow-600 dark:text-yellow-400">Menunggu</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-green-200 bg-green-50 dark:bg-green-950/20">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle size={24} className="text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-700 dark:text-green-300">
                      {applications.filter(a => a.status === 'ACCEPTED' || a.status === 'ACCEPT').length}
                    </div>
                    <div className="text-xs text-green-600 dark:text-green-400">Diterima</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-red-200 bg-red-50 dark:bg-red-950/20">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                    <XCircle size={24} className="text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-700 dark:text-red-300">
                      {applications.filter(a => a.status === 'REJECTED' || a.status === 'REJECT').length}
                    </div>
                    <div className="text-xs text-red-600 dark:text-red-400">Ditolak</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <User size={24} className="text-primary" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-primary">
                      {applications.length}
                    </div>
                    <div className="text-xs text-muted-foreground">Total Pengajuan</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* API Info Banner */}
          <motion.div variants={item}>
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="py-4">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <Clock size={20} className="text-primary" />
                    </div>
                    <div>
                      <div className="font-semibold">Endpoint Pengajuan Kos</div>
                      <div className="text-sm text-muted-foreground">GET /booking/kos → PATCH /booking/:id/status</div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    Total: {applications.length} pengajuan
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Debug info (collapsible) */}
          <details className="text-xs text-muted-foreground p-4 bg-muted/30 rounded-lg border border-dashed">
            <summary className="cursor-pointer font-semibold mb-2">🔍 Debug Info (klik untuk expand)</summary>
            <div className="space-y-1 mt-2 font-mono text-[10px]">
              <div>📊 Applications array length: {applications.length}</div>
              <div>📦 Sample data: {JSON.stringify(applications.slice(0, 1), null, 2)}</div>
              <div>🏠 Kos details loaded: {Object.keys(kosDetails).length} kos</div>
            </div>
          </details>

          <motion.div variants={container} className="grid grid-cols-1 gap-4">
            {applications.map((booking: any) => {
              // Get kos info from booking.kos (nested) or kosDetails (fetched)
              const kosFromBooking = booking.kos
              const kosFromDetails = kosDetails[booking.kosId]
              const kos = kosFromBooking || kosFromDetails
              
              const kosName = kos?.name || kos?.nama || `Kos #${booking.kosId}`
              const kosAddress = kos?.address || kos?.alamat || 'Alamat tidak tersedia'
              const kosPrice = kos?.price_per_month || kos?.price || 0
              
              // Get user info from booking.user (nested in response)
              const user = booking.user
              const userName = user?.name || `User #${booking.userId}`
              const userEmail = user?.email || ''
              const userPhone = user?.phone || ''
              
              console.log('[Applications Render] Rendering booking:', booking.id, 'user:', userName, 'kos:', kosName)
              
              // Calculate duration
              const startDate = new Date(booking.start_date)
              const endDate = new Date(booking.end_date)
              const durationDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
              
              return (
            <motion.div key={booking.id} variants={item}>
              <Card className="border-border/50 hover:shadow-xl transition-all overflow-hidden">
                {/* Status Bar */}
                <div className={`h-2 ${
                  (booking.status === "ACCEPT" || booking.status === "ACCEPTED") ? "bg-green-500" :
                  (booking.status === "REJECT" || booking.status === "REJECTED") ? "bg-red-500" :
                  "bg-yellow-500"
                }`} />
                
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-xl">{kosName}</CardTitle>
                        <Badge variant="outline" className="text-xs">
                          ID: {booking.id}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin size={14} className="flex-shrink-0" />
                        <span className="line-clamp-1">{kosAddress}</span>
                      </div>
                      {kosPrice > 0 && (
                        <div className="text-sm font-semibold text-primary">
                          Rp {kosPrice.toLocaleString('id-ID')} / bulan
                        </div>
                      )}
                    </div>
                    <Badge 
                      variant={
                        (booking.status === "ACCEPT" || booking.status === "ACCEPTED") ? "default" : 
                        (booking.status === "REJECT" || booking.status === "REJECTED") ? "destructive" : 
                        "secondary"
                      }
                      className="text-sm px-4 py-2 gap-1.5 flex-shrink-0"
                    >
                      {(booking.status === "ACCEPT" || booking.status === "ACCEPTED") && <CheckCircle size={14} />}
                      {(booking.status === "REJECT" || booking.status === "REJECTED") && <XCircle size={14} />}
                      {booking.status === "PENDING" && <Clock size={14} />}
                      {(booking.status === "ACCEPT" || booking.status === "ACCEPTED") ? "Diterima" : 
                       (booking.status === "REJECT" || booking.status === "REJECTED") ? "Ditolak" : "Menunggu"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  {/* Info Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <User size={18} className="text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-muted-foreground font-medium">Penyewa</div>
                        <div className="font-semibold truncate">{userName}</div>
                        {userEmail && (
                          <div className="text-xs text-muted-foreground truncate">{userEmail}</div>
                        )}
                        {userPhone && (
                          <div className="text-xs text-muted-foreground">{userPhone}</div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/20">
                      <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                        <Calendar size={18} className="text-blue-600" />
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground font-medium">Mulai</div>
                        <div className="font-semibold text-sm">{startDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-purple-500/5 border border-purple-500/20">
                      <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                        <Calendar size={18} className="text-purple-600" />
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground font-medium">Selesai</div>
                        <div className="font-semibold text-sm">{endDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                      </div>
                    </div>
                  </div>

                  {/* Duration & Contact Info */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border">
                      <div className="flex items-center gap-2 text-sm">
                        <Clock size={16} className="text-muted-foreground" />
                        <span className="text-muted-foreground">Durasi Sewa:</span>
                        <span className="font-bold">{durationDays} hari</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Created: {new Date(booking.start_date).toLocaleDateString('id-ID')}
                      </div>
                    </div>

                    {/* Contact Info */}
                    {(userEmail || userPhone) && (
                      <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
                        <div className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-2">
                          📞 Kontak Penyewa
                        </div>
                        <div className="space-y-1 text-sm">
                          {userEmail && (
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground">📧</span>
                              <a href={`mailto:${userEmail}`} className="text-blue-600 dark:text-blue-400 hover:underline">
                                {userEmail}
                              </a>
                            </div>
                          )}
                          {userPhone && (
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground">📱</span>
                              <a href={`tel:${userPhone}`} className="text-blue-600 dark:text-blue-400 hover:underline">
                                {userPhone}
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  {booking.status === "PENDING" && (
                    <div className="space-y-3 pt-2 border-t-2 border-dashed">
                      <div className="text-sm font-semibold text-center text-muted-foreground">
                        ⚡ Aksi Pengajuan
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Button 
                          size="lg"
                          className="gap-2 h-12 bg-green-600 hover:bg-green-700 shadow-lg hover:shadow-xl transition-all"
                          onClick={() => setStatus(booking.id, "ACCEPTED")}
                        >
                          <CheckCircle size={18} />
                          <span className="font-semibold">Terima</span>
                        </Button>
                        <Button 
                          size="lg"
                          variant="destructive"
                          className="gap-2 h-12 shadow-lg hover:shadow-xl transition-all"
                          onClick={() => setStatus(booking.id, "REJECTED")}
                        >
                          <XCircle size={18} />
                          <span className="font-semibold">Tolak</span>
                        </Button>
                      </div>
                      <div className="text-xs text-center text-muted-foreground bg-muted/30 p-2 rounded">
                        📡 PATCH /booking/{booking.id}/status
                      </div>
                    </div>
                  )}

                  {/* Status Info for Accepted/Rejected */}
                  {(booking.status === "ACCEPT" || booking.status === "ACCEPTED") && (
                    <div className="p-4 rounded-xl bg-green-500/10 border-2 border-green-500/20 text-center">
                      <div className="flex items-center justify-center gap-2 text-green-600 dark:text-green-400 font-semibold">
                        <CheckCircle size={20} />
                        Pengajuan Telah Diterima
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Status tidak dapat diubah lagi
                      </div>
                    </div>
                  )}

                  {(booking.status === "REJECT" || booking.status === "REJECTED") && (
                    <div className="p-4 rounded-xl bg-red-500/10 border-2 border-red-500/20 text-center">
                      <div className="flex items-center justify-center gap-2 text-red-600 dark:text-red-400 font-semibold">
                        <XCircle size={20} />
                        Pengajuan Telah Ditolak
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Status tidak dapat diubah lagi
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
          </motion.div>
        </>
      )}
        
      {!loading && applications.length === 0 && (
        <motion.div variants={item}>
          <Card className="border-dashed">
              <CardContent className="py-12">
                <div className="text-center text-muted-foreground mb-6">
                  <Clock size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">Belum ada pengajuan sewa</p>
                  <p className="text-sm mt-2">Pengajuan dari penyewa akan muncul di sini</p>
                </div>
                
                {/* Testing Checklist */}
                <div className="max-w-2xl mx-auto mt-8 p-6 bg-muted/50 rounded-lg text-left">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    🧪 Checklist Testing Booking
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground">1.</span>
                      <span>Register user dengan role <code className="bg-background px-2 py-0.5 rounded">SOCIETY</code></span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground">2.</span>
                      <span>Login sebagai SOCIETY → simpan token</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground">3.</span>
                      <span>POST <code className="bg-background px-2 py-0.5 rounded">/booking</code> untuk ajukan sewa kos</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground">4.</span>
                      <span>GET <code className="bg-background px-2 py-0.5 rounded">/booking/my</code> untuk cek status PENDING</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground">5.</span>
                      <span>Register user dengan role <code className="bg-background px-2 py-0.5 rounded">OWNER</code></span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground">6.</span>
                      <span>Login sebagai OWNER → simpan token</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground">7.</span>
                      <span>POST <code className="bg-background px-2 py-0.5 rounded">/kos</code> untuk buat kos baru</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground">8.</span>
                      <span>GET <code className="bg-background px-2 py-0.5 rounded">/booking/kos</code> untuk lihat pengajuan dari SOCIETY</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground">9.</span>
                      <span>PATCH <code className="bg-background px-2 py-0.5 rounded">/booking/:id/status</code> dengan status ACCEPT/REJECT</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground">10.</span>
                      <span>Login lagi sebagai SOCIETY → GET <code className="bg-background px-2 py-0.5 rounded">/booking/my</code> untuk verifikasi status berubah</span>
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded text-xs">
                    💡 <strong>Penting:</strong> User SOCIETY hanya bisa booking kos yang dibuat oleh user OWNER. Pastikan kos sudah dibuat terlebih dahulu sebelum melakukan booking.
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )
      }
    </motion.div>
  )
}
