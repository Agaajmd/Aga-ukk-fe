"use client"

import { useEffect, useState } from "react"
import { motion, useScroll, useSpring } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/enhanced-toast"
import { BookingApi } from "@/lib/api"
import { MapPin, Calendar, Clock, CheckCircle, XCircle, FileText, ChevronLeft, ChevronRight, Search, User } from "lucide-react"
import Image from "next/image"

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

export default function AdminHistoryPage() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })
  
  const [bookings, setBookings] = useState<any[]>([])
  const [stats, setStats] = useState({ total: 0, pending: 0, accepted: 0, rejected: 0 })
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const toast = useToast()

  const load = async (page = 1, status?: string, search?: string) => {
    try {
      setLoading(true)
      console.log('[AdminHistory] Fetching with:', { page, status, search })
      
      const params: any = { page, limit: 10 }
      if (status && status !== 'ALL') {
        params.status = status
      }
      if (search && search.trim()) {
        params.search = search.trim()
      }
      
      const { bookings: data, stats: statsData, pagination: paginationData } = await BookingApi.adminHistory(params)
      
      console.log('[AdminHistory] Response:', { data, statsData, paginationData })
      setBookings(data || [])
      setStats(statsData || { total: 0, pending: 0, accepted: 0, rejected: 0 })
      setPagination(paginationData || { page: 1, limit: 10, total: 0, totalPages: 0 })
    } catch (error) {
      console.error('[AdminHistory] Error:', error)
      toast.error('Gagal memuat history')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(1, statusFilter === 'ALL' ? undefined : statusFilter, searchQuery)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, searchQuery])

  const handlePageChange = (newPage: number) => {
    load(newPage, statusFilter === 'ALL' ? undefined : statusFilter, searchQuery)
  }

  const handleSearch = () => {
    setSearchQuery(searchInput)
  }

  const handleClearSearch = () => {
    setSearchInput('')
    setSearchQuery('')
  }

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
        className="container mx-auto py-8 space-y-6"
      >
        {/* Header */}
        <motion.div 
          variants={item}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              History Booking
            </h1>
            <p className="text-muted-foreground mt-2">Kelola dan pantau semua booking</p>
          </div>
        <Button 
          onClick={() => load(pagination.page, statusFilter === 'ALL' ? undefined : statusFilter, searchQuery)} 
          disabled={loading}
          variant="outline"
        >
          {loading ? 'Memuat...' : 'Refresh'}
        </Button>
      </motion.div>

      {/* Statistics */}
      {!loading && (
        <motion.div 
          initial="hidden"
          animate="show"
          variants={container}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <motion.div variants={item}>
            <Card className="border-border/40">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">{stats.total}</div>
                    <div className="text-xs text-muted-foreground">Total</div>
                  </div>
                  <FileText className="w-8 h-8 text-muted-foreground/40" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="border-border/40">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">{stats.pending}</div>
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
                    <div className="text-2xl font-bold">{stats.accepted}</div>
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
                    <div className="text-2xl font-bold">{stats.rejected}</div>
                    <div className="text-xs text-muted-foreground">Ditolak</div>
                  </div>
                  <XCircle className="w-8 h-8 text-muted-foreground/40" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}

      {/* Filter & Search */}
      <Card className="border-border/40">
        <CardContent className="pt-6 space-y-3">
          {/* Status Filter */}
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={statusFilter === 'ALL' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter('ALL')}
            >
              Semua
            </Button>
            <Button
              variant={statusFilter === 'PENDING' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter('PENDING')}
            >
              Menunggu
            </Button>
            <Button
              variant={statusFilter === 'ACCEPT' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter('ACCEPT')}
            >
              Diterima
            </Button>
            <Button
              variant={statusFilter === 'REJECT' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter('REJECT')}
            >
              Ditolak
            </Button>
          </div>

          {/* Search */}
          <div className="flex gap-2">
            <Input
              placeholder="Cari nama penyewa..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <Button size="sm" onClick={handleSearch}>
              Cari
            </Button>
            {searchQuery && (
              <Button size="sm" variant="outline" onClick={handleClearSearch}>
                Clear
              </Button>
            )}
          </div>

          <div className="text-xs text-muted-foreground">
            {bookings.length} dari {pagination.total} booking
          </div>
        </CardContent>
      </Card>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-12">
          <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      )}

      {/* Bookings List */}
      {!loading && (
        <motion.div initial="hidden" animate="show" variants={container} className="space-y-4">
          {bookings.map((booking) => {
            const kos = booking.kos || {}
            const user = booking.user || {}
            const startDate = new Date(booking.start_date)
            const endDate = new Date(booking.end_date)
            const duration = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))

            const statusColor = 
              booking.status === 'PENDING' ? 'bg-yellow-500' :
              (booking.status === 'ACCEPTED' || booking.status === 'ACCEPT') ? 'bg-green-500' :
              'bg-red-500'

            const statusText =
              booking.status === 'PENDING' ? 'Menunggu' :
              (booking.status === 'ACCEPTED' || booking.status === 'ACCEPT') ? 'Diterima' : 'Ditolak'

            return (
              <motion.div key={booking.id} variants={item}>
                <Card className="overflow-hidden">
                  <div className={`h-2 ${statusColor}`} />
                  
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex gap-4 flex-1">
                        {/* Kos Image */}
                        {kos.images?.[0] && (
                          <div className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                            <Image
                              src={kos.images[0]}
                              alt={kos.name || 'Kos'}
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}
                        
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-xl">
                              {kos.name || `Kos #${booking.kosId}`}
                            </CardTitle>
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
                      </div>
                      
                      <Badge 
                        variant={
                          booking.status === 'PENDING' ? 'secondary' :
                          (booking.status === 'ACCEPTED' || booking.status === 'ACCEPT') ? 'default' :
                          'destructive'
                        }
                      >
                        {statusText}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {/* User Info */}
                    <div className="p-3 rounded-lg border border-border/40">
                      <div className="flex items-start gap-3">
                        <User className="w-5 h-5 text-muted-foreground/40 flex-shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-muted-foreground mb-1">Penyewa</div>
                          <div className="font-semibold text-sm">{user.name || `User #${booking.userId}`}</div>
                          {user.email && <div className="text-xs text-muted-foreground truncate">{user.email}</div>}
                          {user.phone && <div className="text-xs text-muted-foreground">{user.phone}</div>}
                        </div>
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg border border-border/40">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground/40" />
                          <div>
                            <div className="text-xs text-muted-foreground">Mulai</div>
                            <div className="font-semibold text-sm">
                              {startDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-3 rounded-lg border border-border/40">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground/40" />
                          <div>
                            <div className="text-xs text-muted-foreground">Selesai</div>
                            <div className="font-semibold text-sm">
                              {endDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg border border-border/40 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground/40" />
                      <span className="text-sm text-muted-foreground">Durasi:</span>
                      <span className="font-semibold text-sm">{duration} hari</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}

          {bookings.length === 0 && (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">Tidak ada booking ditemukan</p>
                <p className="text-sm mt-2">
                  {searchQuery 
                    ? `Tidak ada hasil untuk "${searchQuery}"` 
                    : 'Belum ada history booking'}
                </p>
              </CardContent>
            </Card>
          )}
        </motion.div>
      )}

      {/* Pagination */}
      {!loading && pagination.totalPages > 1 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Halaman {pagination.page} dari {pagination.totalPages}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page === 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page === pagination.totalPages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      </motion.div>
    </>
  )
}
