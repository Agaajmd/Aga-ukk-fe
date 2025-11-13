"use client"

import { useEffect, useState } from "react"
import { motion, useScroll, useSpring } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/enhanced-toast"
import { BookingApi } from "@/lib/api"
import { MapPin, Calendar, Clock, CheckCircle, XCircle, FileText, ChevronLeft, ChevronRight, User } from "lucide-react"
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
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [tempStartDate, setTempStartDate] = useState('')
  const [tempEndDate, setTempEndDate] = useState('')
  const toast = useToast()

  const load = async (page = 1, status?: string, start?: string, end?: string) => {
    try {
      setLoading(true)
      console.log('[AdminHistory] Fetching with:', { page, status, start, end })
      
      const params: any = { page, limit: 10 }
      if (status && status !== 'ALL') {
        params.status = status
      }
      if (start && start.trim()) {
        params.startDate = start.trim()
      }
      if (end && end.trim()) {
        params.endDate = end.trim()
      }
      
      const { bookings: data, stats: statsData, pagination: paginationData } = await BookingApi.adminHistory(params)
      
      console.log('[AdminHistory] Response:', { data, statsData, paginationData })
      
      // Client-side filtering jika backend tidak filter dengan benar
      let filteredData = data || []
      
      if (start && start.trim()) {
        const startFilter = new Date(start.trim())
        startFilter.setHours(0, 0, 0, 0)
        console.log('[AdminHistory] Filtering start date:', startFilter)
        
        filteredData = filteredData.filter((booking: any) => {
          const bookingDate = new Date(booking.start_date)
          bookingDate.setHours(0, 0, 0, 0)
          const isValid = bookingDate >= startFilter
          console.log('[AdminHistory] Booking date:', bookingDate, 'vs Start filter:', startFilter, '= Valid:', isValid)
          return isValid
        })
      }
      
      if (end && end.trim()) {
        const endFilter = new Date(end.trim())
        endFilter.setHours(23, 59, 59, 999)
        console.log('[AdminHistory] Filtering end date:', endFilter)
        
        filteredData = filteredData.filter((booking: any) => {
          const bookingDate = new Date(booking.start_date)
          bookingDate.setHours(0, 0, 0, 0)
          const isValid = bookingDate <= endFilter
          console.log('[AdminHistory] Booking date:', bookingDate, 'vs End filter:', endFilter, '= Valid:', isValid)
          return isValid
        })
      }
      
      console.log('[AdminHistory] Filtered data count:', filteredData.length)
      
      setBookings(filteredData)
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
    load(1, statusFilter === 'ALL' ? undefined : statusFilter, startDate, endDate)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, startDate, endDate])

  const handlePageChange = (newPage: number) => {
    load(newPage, statusFilter === 'ALL' ? undefined : statusFilter, startDate, endDate)
  }

  const handleApplyDateFilter = () => {
    setStartDate(tempStartDate)
    setEndDate(tempEndDate)
  }

  const handleClearFilters = () => {
    setStartDate('')
    setEndDate('')
    setTempStartDate('')
    setTempEndDate('')
    setStatusFilter('ALL')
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
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">
              History Booking
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-2">Kelola dan pantau semua booking</p>
          </div>
        <Button 
          onClick={() => load(pagination.page, statusFilter === 'ALL' ? undefined : statusFilter, startDate, endDate)} 
          disabled={loading}
          variant="outline"
          size="sm"
          className="w-full md:w-auto h-8 sm:h-9"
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
              <CardContent className="pt-4 sm:pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xl sm:text-2xl font-bold">{stats.total}</div>
                    <div className="text-[10px] sm:text-xs text-muted-foreground">Total</div>
                  </div>
                  <FileText className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground/40" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="border-border/40">
              <CardContent className="pt-4 sm:pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xl sm:text-2xl font-bold">{stats.pending}</div>
                    <div className="text-[10px] sm:text-xs text-muted-foreground">Menunggu</div>
                  </div>
                  <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground/40" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="border-border/40">
              <CardContent className="pt-4 sm:pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xl sm:text-2xl font-bold">{stats.accepted}</div>
                    <div className="text-[10px] sm:text-xs text-muted-foreground">Diterima</div>
                  </div>
                  <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground/40" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="border-border/40">
              <CardContent className="pt-4 sm:pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xl sm:text-2xl font-bold">{stats.rejected}</div>
                    <div className="text-[10px] sm:text-xs text-muted-foreground">Ditolak</div>
                  </div>
                  <XCircle className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground/40" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}

      {/* Filter */}
      <Card className="border-border/40">
        <CardContent className="pt-4 sm:pt-6 space-y-4">
          {/* Status Filter */}
          <div>
            <label className="text-xs sm:text-sm font-medium text-muted-foreground mb-2 block">Filter Status</label>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={statusFilter === 'ALL' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('ALL')}
                className="h-8 text-xs"
              >
                Semua
              </Button>
              <Button
                variant={statusFilter === 'PENDING' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('PENDING')}
                className="h-8 text-xs"
              >
                Menunggu
              </Button>
              <Button
                variant={statusFilter === 'ACCEPT' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('ACCEPT')}
                className="h-8 text-xs"
              >
                Diterima
              </Button>
              <Button
                variant={statusFilter === 'REJECT' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('REJECT')}
                className="h-8 text-xs"
              >
                Ditolak
              </Button>
            </div>
          </div>

          {/* Date Filters */}
          <div>
            <label className="text-xs sm:text-sm font-medium text-muted-foreground mb-2 block">
              Filter Berdasarkan Tanggal Booking
            </label>
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] sm:text-xs text-muted-foreground mb-1.5 block">
                    Dari Tanggal
                  </label>
                  <Input
                    type="date"
                    value={tempStartDate}
                    onChange={(e) => setTempStartDate(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleApplyDateFilter()}
                    className="h-9 sm:h-10 text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] sm:text-xs text-muted-foreground mb-1.5 block">
                    Sampai Tanggal
                  </label>
                  <Input
                    type="date"
                    value={tempEndDate}
                    onChange={(e) => setTempEndDate(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleApplyDateFilter()}
                    className="h-9 sm:h-10 text-xs sm:text-sm"
                    min={tempStartDate || undefined}
                  />
                </div>
              </div>
              <Button 
                onClick={handleApplyDateFilter}
                disabled={!tempStartDate && !tempEndDate}
                size="sm"
                className="w-full sm:w-auto h-9 text-xs sm:text-sm"
              >
                Terapkan Filter Tanggal
              </Button>
            </div>
          </div>

          {/* Active Filters Display */}
          {(startDate || endDate) && (
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-xs text-muted-foreground">Filter Aktif:</span>
              {startDate && (
                <Badge variant="secondary" className="text-xs">
                  Dari: {new Date(startDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                </Badge>
              )}
              {endDate && (
                <Badge variant="secondary" className="text-xs">
                  Sampai: {new Date(endDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                </Badge>
              )}
            </div>
          )}

          {/* Clear All Filters & Info */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-2 border-t border-border/40">
            <div className="text-xs text-muted-foreground">
              Menampilkan <span className="font-semibold text-foreground">{bookings.length}</span> dari <span className="font-semibold text-foreground">{pagination.total}</span> booking
            </div>
            {(startDate || endDate || statusFilter !== 'ALL') && (
              <Button 
                size="sm" 
                variant="outline" 
                onClick={handleClearFilters}
                className="h-7 text-xs border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
              >
                Reset Semua Filter
              </Button>
            )}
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
                  
                  <CardHeader className="pb-3 sm:pb-6">
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-3 sm:gap-4">
                      <div className="flex gap-3 sm:gap-4 flex-1 w-full">
                        {/* Kos Image */}
                        {kos.images?.[0] && (
                          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden flex-shrink-0">
                            <Image
                              src={kos.images[0]}
                              alt={kos.name || 'Kos'}
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}
                        
                        <div className="space-y-1 sm:space-y-2 flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                            <CardTitle className="text-base sm:text-xl truncate">
                              {kos.name || `Kos #${booking.kosId}`}
                            </CardTitle>
                            <Badge variant="outline" className="text-[10px] sm:text-xs w-fit">ID: {booking.id}</Badge>
                          </div>
                          <div className="flex items-start gap-2 text-xs sm:text-sm text-muted-foreground">
                            <MapPin className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0 mt-0.5" />
                            <span className="line-clamp-2">{kos.address || 'Alamat tidak tersedia'}</span>
                          </div>
                          {kos.price_per_month && (
                            <div className="text-xs sm:text-sm font-semibold text-primary">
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
                        className="text-[10px] sm:text-xs w-fit"
                      >
                        {statusText}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-2 sm:space-y-3 pt-0">
                    {/* User Info */}
                    <div className="p-2 sm:p-3 rounded-lg border border-border/40">
                      <div className="flex items-start gap-2 sm:gap-3">
                        <User className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground/40 flex-shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <div className="text-[10px] sm:text-xs text-muted-foreground mb-1">Penyewa</div>
                          <div className="font-semibold text-xs sm:text-sm">{user.name || `User #${booking.userId}`}</div>
                          {user.email && <div className="text-[10px] sm:text-xs text-muted-foreground truncate">{user.email}</div>}
                          {user.phone && <div className="text-[10px] sm:text-xs text-muted-foreground">{user.phone}</div>}
                        </div>
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-2 sm:gap-3">
                      <div className="p-2 sm:p-3 rounded-lg border border-border/40">
                        <div className="flex items-center gap-1 sm:gap-2">
                          <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-muted-foreground/40 flex-shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[10px] sm:text-xs text-muted-foreground">Mulai</div>
                            <div className="font-semibold text-xs sm:text-sm truncate">
                              {startDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-2 sm:p-3 rounded-lg border border-border/40">
                        <div className="flex items-center gap-1 sm:gap-2">
                          <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-muted-foreground/40 flex-shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[10px] sm:text-xs text-muted-foreground">Selesai</div>
                            <div className="font-semibold text-xs sm:text-sm truncate">
                              {endDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-2 sm:p-3 rounded-lg border border-border/40 flex items-center gap-2">
                      <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-muted-foreground/40" />
                      <span className="text-xs sm:text-sm text-muted-foreground">Durasi:</span>
                      <span className="font-semibold text-xs sm:text-sm">{duration} hari</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}

          {bookings.length === 0 && (
            <Card className="border-dashed">
              <CardContent className="py-8 sm:py-12 text-center text-muted-foreground">
                <FileText className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4 opacity-50" />
                <p className="text-base sm:text-lg font-medium">Tidak ada booking ditemukan</p>
                <p className="text-xs sm:text-sm mt-2">
                  {(startDate || endDate || statusFilter !== 'ALL')
                    ? 'Tidak ada hasil dengan filter yang dipilih' 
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
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-muted-foreground">
                Halaman {pagination.page} dari {pagination.totalPages}
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page === 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                  className="flex-1 sm:flex-none h-8 sm:h-9 text-xs sm:text-sm"
                >
                  <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                  Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page === pagination.totalPages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                  className="flex-1 sm:flex-none h-8 sm:h-9 text-xs sm:text-sm"
                >
                  Next
                  <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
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
