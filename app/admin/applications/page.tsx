"use client"

import { useEffect, useState } from "react"
import { motion, useScroll, useSpring } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/enhanced-toast"
import { BookingApi } from "@/lib/api"
import { MapPin, Calendar, User, CheckCircle, XCircle, Clock, Mail, Phone } from "lucide-react"

const container = {
  hidden: { opacity: 0 },
  show: { 
    opacity: 1, 
    transition: { 
      staggerChildren: 0.08,
      delayChildren: 0.1
    } 
  },
}

const item = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  show: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15
    }
  },
}

export default function AdminApplicationsPage() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })
  
  const [applications, setApplications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const toast = useToast()

  const load = async () => {
    try {
      setLoading(true)
      console.log('[Applications] Fetching bookings...')
      const { data } = await BookingApi.ownerBookings()
      console.log('[Applications] Response:', data)
      setApplications(data || [])
    } catch (error) {
      console.error('[Applications] Error:', error)
      toast.error('Gagal memuat pengajuan')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      await BookingApi.updateBookingStatus(id, status as any)
      toast.success(`Pengajuan berhasil ${status === 'ACCEPT' ? 'diterima' : 'ditolak'}`)
      load()
    } catch (error: any) {
      toast.error(error?.message || 'Gagal update status')
    }
  }

  const pendingCount = applications.filter(a => a.status === 'PENDING').length
  const acceptedCount = applications.filter(a => a.status === 'ACCEPTED' || a.status === 'ACCEPT').length
  const rejectedCount = applications.filter(a => a.status === 'REJECTED' || a.status === 'REJECT').length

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
        className="container mx-auto py-8 px-4 space-y-6"
      >
        {/* Header */}
        <motion.div 
          variants={item}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Pengajuan Sewa Kos
            </h1>
            <p className="text-muted-foreground mt-2">Kelola semua pengajuan sewa dari penyewa</p>
          </div>
        <Button 
          onClick={load} 
          disabled={loading}
          variant="outline"
          className="gap-2 transition-all duration-300"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              Memuat...
            </>
          ) : (
            'Refresh'
          )}
        </Button>
      </motion.div>

      {/* Statistics */}
      {!loading && (
        <motion.div 
          initial="hidden"
          animate="show"
          variants={container}
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <motion.div variants={item}>
            <Card className="border-border/40">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">{pendingCount}</div>
                    <div className="text-xs text-muted-foreground">Menunggu</div>
                  </div>
                  <Clock className="w-8 h-8 text-muted-foreground/40" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="border-border/40">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">{acceptedCount}</div>
                    <div className="text-xs text-muted-foreground">Diterima</div>
                  </div>
                  <CheckCircle className="w-8 h-8 text-muted-foreground/40" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="border-border/40">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">{rejectedCount}</div>
                    <div className="text-xs text-muted-foreground">Ditolak</div>
                  </div>
                  <XCircle className="w-8 h-8 text-muted-foreground/40" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="border-border/40">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">{applications.length}</div>
                    <div className="text-xs text-muted-foreground">Total</div>
                  </div>
                  <User className="w-8 h-8 text-muted-foreground/40" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}

      {/* Loading */}
      {loading && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-16 space-y-4"
        >
          <div className="relative">
            <div className="animate-spin h-16 w-16 border-4 border-primary/30 border-t-primary rounded-full"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <Clock className="w-6 h-6 text-primary animate-pulse" />
            </div>
          </div>
          <p className="text-sm text-muted-foreground font-medium">Memuat data pengajuan...</p>
        </motion.div>
      )}

      {/* Applications List */}
      {!loading && (
        <motion.div initial="hidden" animate="show" variants={container} className="space-y-4">
          {applications.map((booking) => {
            const kos = booking.kos || {}
            const user = booking.user || {}
            const startDate = new Date(booking.start_date)
            const endDate = new Date(booking.end_date)
            const duration = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))

            const statusColor = 
              booking.status === 'PENDING' ? 'bg-yellow-500' :
              (booking.status === 'ACCEPTED' || booking.status === 'ACCEPT') ? 'bg-green-500' :
              'bg-red-500'

            return (
              <motion.div 
                key={booking.id} 
                variants={item}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="overflow-hidden hover:shadow-2xl transition-all duration-300 border-border/50">
                  {/* Status Bar */}
                  <div className={`h-1.5 ${statusColor}`} />
                  
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-xl">{kos.name || `Kos #${booking.kosId}`}</CardTitle>
                          <Badge variant="outline" className="text-xs">ID: {booking.id}</Badge>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          <span>{kos.address || 'Alamat tidak tersedia'}</span>
                        </div>
                        {kos.price_per_month && (
                          <div className="text-sm font-semibold text-primary">
                            Rp {Number(kos.price_per_month).toLocaleString('id-ID')} / bulan
                          </div>
                        )}
                      </div>
                      <Badge 
                        variant={
                          booking.status === 'PENDING' ? 'secondary' :
                          (booking.status === 'ACCEPTED' || booking.status === 'ACCEPT') ? 'default' :
                          'destructive'
                        }
                        className="gap-1"
                      >
                        {booking.status === 'PENDING' && <Clock className="w-3 h-3" />}
                        {(booking.status === 'ACCEPTED' || booking.status === 'ACCEPT') && <CheckCircle className="w-3 h-3" />}
                        {(booking.status === 'REJECTED' || booking.status === 'REJECT') && <XCircle className="w-3 h-3" />}
                        {booking.status === 'PENDING' ? 'Menunggu' :
                         (booking.status === 'ACCEPTED' || booking.status === 'ACCEPT') ? 'Diterima' : 'Ditolak'}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Info Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {/* User Info */}
                      <div className="p-3 rounded-lg border border-border/40">
                        <div className="text-xs text-muted-foreground mb-2">Penyewa</div>
                        <div className="font-medium text-sm">{user.name || `User #${booking.userId}`}</div>
                        {user.email && (
                          <div className="text-xs text-muted-foreground mt-1">{user.email}</div>
                        )}
                        {user.phone && (
                          <div className="text-xs text-muted-foreground">{user.phone}</div>
                        )}
                      </div>

                      {/* Start Date */}
                      <div className="p-3 rounded-lg border border-border/40">
                        <div className="text-xs text-muted-foreground mb-2">Tanggal Mulai</div>
                        <div className="font-medium text-sm">
                          {startDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                      </div>

                      {/* End Date */}
                      <div className="p-3 rounded-lg border border-border/40">
                        <div className="text-xs text-muted-foreground mb-2">Tanggal Selesai</div>
                        <div className="font-medium text-sm">
                          {endDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                    </div>

                    {/* Duration */}
                    <div className="p-3 rounded-lg bg-muted/50 border flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Durasi Sewa:</span>
                        <span className="font-bold">{duration} hari</span>
                      </div>
                    </div>

                    {/* Actions */}
                    {booking.status === 'PENDING' && (
                      <div className="pt-4 border-t">
                        <div className="grid grid-cols-2 gap-2">
                          <Button 
                            size="sm"
                            onClick={() => handleUpdateStatus(booking.id, 'ACCEPT')}
                          >
                            Terima
                          </Button>
                          <Button 
                            size="sm"
                            variant="outline"
                            onClick={() => handleUpdateStatus(booking.id, 'REJECT')}
                          >
                            Tolak
                          </Button>
                        </div>
                      </div>
                    )}

                    {(booking.status === 'ACCEPTED' || booking.status === 'ACCEPT') && (
                      <div className="pt-4 border-t">
                        <div className="text-xs text-center text-muted-foreground">
                          Diterima
                        </div>
                      </div>
                    )}

                    {(booking.status === 'REJECTED' || booking.status === 'REJECT') && (
                      <div className="pt-4 border-t">
                        <div className="text-xs text-center text-muted-foreground">
                          Ditolak
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}

          {applications.length === 0 && (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center text-muted-foreground">
                <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">Belum ada pengajuan sewa</p>
                <p className="text-sm mt-2">Pengajuan dari penyewa akan muncul di sini</p>
              </CardContent>
            </Card>
          )}
        </motion.div>
      )}
      </motion.div>
    </>
  )
}
