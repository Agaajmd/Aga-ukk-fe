"use client"

import { useEffect, useState } from "react"
import { motion, useScroll, useSpring } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/enhanced-toast"
import { BookingApi } from "@/lib/api"
import { MapPin, Calendar, Clock, CheckCircle, XCircle, FileText, ChevronLeft, ChevronRight, Download } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
}

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 },
}

export default function UserHistoryPage() {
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
  const toast = useToast()

  const load = async (page = 1, status?: string) => {
    try {
      setLoading(true)
      console.log('[UserHistory] Fetching with:', { page, status })
      
      const params: any = { page, limit: 10 }
      if (status && status !== 'ALL') {
        params.status = status
      }
      
      const { bookings: data, stats: statsData, pagination: paginationData } = await BookingApi.userHistory(params)
      
      console.log('[UserHistory] Response:', { data, statsData, paginationData })
      setBookings(data || [])
      setStats(statsData || { total: 0, pending: 0, accepted: 0, rejected: 0 })
      setPagination(paginationData || { page: 1, limit: 10, total: 0, totalPages: 0 })
    } catch (error) {
      console.error('[UserHistory] Error:', error)
      toast.error('Gagal memuat history')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(1, statusFilter === 'ALL' ? undefined : statusFilter)
  }, [statusFilter])

  const handlePageChange = (newPage: number) => {
    load(newPage, statusFilter === 'ALL' ? undefined : statusFilter)
  }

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
      
      // Create professional invoice HTML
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
    .pricing-row.subtotal { border-top: 1px solid #eee; margin-top: 10px; }
    .pricing-row.total { border-top: 2px solid #333; margin-top: 10px; font-size: 20px; font-weight: bold; }
    .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 14px; }
    .status { display: inline-block; padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: bold; }
    .status.unpaid { background: #fee; color: #c33; }
    .status.paid { background: #efe; color: #3c3; }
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
        <motion.div variants={item} className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Riwayat Booking</h1>
            <p className="text-muted-foreground">Lihat semua riwayat booking kos Anda</p>
          </div>
          <Button onClick={() => load(pagination.page, statusFilter === 'ALL' ? undefined : statusFilter)} disabled={loading}>
            {loading ? 'Memuat...' : 'Refresh'}
          </Button>
        </motion.div>

        {/* Statistics */}
        {!loading && (
          <motion.div variants={item} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-700">{stats.total}</div>
                  <div className="text-xs text-blue-600">Total</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-yellow-50 border-yellow-200">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-yellow-700">{stats.pending}</div>
                  <div className="text-xs text-yellow-600">Menunggu</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-green-50 border-green-200">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-700">{stats.accepted}</div>
                  <div className="text-xs text-green-600">Diterima</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-red-50 border-red-200">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                  <XCircle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-red-700">{stats.rejected}</div>
                  <div className="text-xs text-red-600">Ditolak</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        )}

        {/* Filter */}
        <motion.div variants={item}>
          <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Filter Status:</label>
              <div className="flex gap-2">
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
            </div>
            <div className="text-sm text-muted-foreground">
              Menampilkan {bookings.length} dari {pagination.total} booking
            </div>
          </div>
        </CardContent>
        </Card>
        </motion.div>

        {/* Loading */}
        {loading && (
          <motion.div 
            variants={item}
            className="flex justify-center py-12"
          >
            <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full"></div>
          </motion.div>
        )}

        {/* Bookings List */}
        {!loading && (
          <motion.div variants={item} className="space-y-4">
          {bookings.map((booking) => {
            const kos = booking.kos || {}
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
                              <Link href={`/kos/${booking.kosId}`} className="hover:text-primary">
                                {kos.name || `Kos #${booking.kosId}`}
                              </Link>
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
                        className="gap-1"
                      >
                        {booking.status === 'PENDING' && <Clock className="w-3 h-3" />}
                        {(booking.status === 'ACCEPTED' || booking.status === 'ACCEPT') && <CheckCircle className="w-3 h-3" />}
                        {(booking.status === 'REJECTED' || booking.status === 'REJECT') && <XCircle className="w-3 h-3" />}
                        {statusText}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-blue-600" />
                          <div>
                            <div className="text-xs text-blue-600">Mulai</div>
                            <div className="font-semibold">
                              {startDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-3 rounded-lg bg-pink-50 border border-pink-200">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-pink-600" />
                          <div>
                            <div className="text-xs text-pink-600">Selesai</div>
                            <div className="font-semibold">
                              {endDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-muted/50 border flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Durasi:</span>
                        <span className="font-bold">{duration} hari</span>
                      </div>
                    </div>

                    {/* Actions */}
                    {(booking.status === 'ACCEPTED' || booking.status === 'ACCEPT') && (
                      <div className="grid grid-cols-2 gap-2">
                        <Button 
                          className="gap-2"
                          onClick={() => handleDownloadInvoice(booking.id, false)}
                        >
                          <Download className="w-4 h-4" />
                          Invoice
                        </Button>
                        <Button 
                          variant="outline"
                          className="gap-2"
                          onClick={() => handleDownloadInvoice(booking.id, true)}
                        >
                          <Download className="w-4 h-4" />
                          Thermal
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}

          {bookings.length === 0 && (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">Belum ada riwayat booking</p>
                <p className="text-sm mt-2">Booking yang Anda buat akan muncul di sini</p>
              </CardContent>
            </Card>
          )}
        </motion.div>
        )}

        {/* Pagination */}
        {!loading && pagination.totalPages > 1 && (
          <motion.div variants={item}>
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
          </motion.div>
        )}
      </motion.div>
    </>
  )
}
