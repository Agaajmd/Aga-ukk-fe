"use client"

import { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BookingApi } from "@/lib/api"
import type { BookingItem } from "@/lib/api/types"
import { Calendar, Download, Filter } from "lucide-react"

type Application = BookingItem

export default function AdminTransactionsPage() {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [month, setMonth] = useState<string>(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`
  }) // yyyy-MM format
  const [specificDate, setSpecificDate] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')

  const load = async () => {
    try {
      setLoading(true)
      const { bookings } = await BookingApi.adminHistory({ limit: 1000 })
      
      // Filter by month
      if (month) {
        const [year, monthNum] = month.split('-')
        const filtered = bookings.filter((booking: BookingItem) => {
          const date = new Date(booking.start_date)
          const bookingYear = date.getFullYear().toString()
          const bookingMonth = (date.getMonth() + 1).toString().padStart(2, '0')
          return bookingYear === year && bookingMonth === monthNum
        })
        setApps(filtered)
      } else {
        setApps(bookings)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [month])

  const filtered = useMemo(() => {
    let result = apps
    
    // Filter by specific date
    if (specificDate) {
      result = result.filter(a => {
        const date = new Date(a.start_date).toISOString().split('T')[0]
        return date === specificDate
      })
    }
    
    // Filter by status
    if (statusFilter !== 'ALL') {
      result = result.filter(a => a.status === statusFilter)
    }
    
    return result
  }, [apps, specificDate, statusFilter])

  const groups = useMemo(() => {
    const map: Record<string, Application[]> = {}
    for (const a of filtered) {
      const d = new Date(a.start_date)
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
      map[key] ||= []
      map[key].push(a)
    }
    const entries = Object.entries(map).sort((a,b) => a[0] < b[0] ? 1 : -1)
    return entries
  }, [filtered])

  const exportToCSV = () => {
    const csvData = filtered.map(a => ({
      ID: a.id,
      User: a.userId,
      Kos: a.kosId,
      'Tanggal Mulai': new Date(a.start_date).toLocaleDateString('id-ID'),
      'Tanggal Selesai': new Date(a.end_date).toLocaleDateString('id-ID'),
      Status: a.status
    }))
    
    const headers = Object.keys(csvData[0] || {}).join(',')
    const rows = csvData.map(row => Object.values(row).join(','))
    const csv = [headers, ...rows].join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `transaksi-${month || 'semua'}.csv`
    a.click()
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 sm:space-y-5 md:space-y-6 py-4 sm:py-6 md:py-8 px-3 sm:px-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Histori Transaksi</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">Kelola dan pantau semua transaksi pemesanan kos</p>
        </div>
      </div>

      {/* Filters */}
      <Card className="border-border/50">
        <CardHeader className="px-4 sm:px-6 py-4 sm:py-6">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            <CardTitle className="text-base sm:text-lg md:text-xl">Filter & Export</CardTitle>
          </div>
          <CardDescription className="text-xs sm:text-sm mt-0.5">
            Filter berdasarkan bulan, tanggal, dan status
          </CardDescription>
        </CardHeader>
        <CardContent className="px-4 sm:px-6 space-y-3 sm:space-y-4">
          {/* Filter Row 1: Month & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                Pilih Bulan
              </label>
              <input 
                type="month" 
                value={month} 
                onChange={(e) => setMonth(e.target.value)} 
                className="w-full h-9 rounded-md border bg-transparent px-3 text-xs sm:text-sm"
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs sm:text-sm font-medium text-muted-foreground">
                Tanggal Spesifik (Opsional)
              </label>
              <input 
                type="date" 
                value={specificDate} 
                onChange={(e) => setSpecificDate(e.target.value)} 
                className="w-full h-9 rounded-md border bg-transparent px-3 text-xs sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs sm:text-sm font-medium text-muted-foreground">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full h-9 rounded-md border bg-transparent px-3 text-xs sm:text-sm"
              >
                <option value="ALL">Semua Status</option>
                <option value="PENDING">Pending</option>
                <option value="ACCEPT">Accepted</option>
                <option value="REJECT">Rejected</option>
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Button 
              variant="outline" 
              size="sm"
              className="h-9 text-xs sm:text-sm w-full sm:w-auto" 
              onClick={load}
            >
              Refresh Data
            </Button>
            <Button 
              variant="default" 
              size="sm"
              className="h-9 text-xs sm:text-sm w-full sm:w-auto gap-2" 
              onClick={exportToCSV}
              disabled={filtered.length === 0}
            >
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
            {(specificDate || statusFilter !== 'ALL') && (
              <Button 
                variant="ghost" 
                size="sm"
                className="h-9 text-xs sm:text-sm w-full sm:w-auto" 
                onClick={() => {
                  setSpecificDate('')
                  setStatusFilter('ALL')
                }}
              >
                Reset Filter
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <Card className="border-border/50">
        <CardHeader className="px-4 sm:px-6 py-4 sm:py-6">
          <CardTitle className="text-base sm:text-lg md:text-xl">Ringkasan Transaksi</CardTitle>
          <CardDescription className="text-xs sm:text-sm mt-0.5">
            {month ? `Periode: ${new Date(month + '-01').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}` : 'Semua periode'}
          </CardDescription>
        </CardHeader>
        <CardContent className="px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <Summary label="Total" value={filtered.length} color="bg-primary/10 text-primary border-primary/20" />
            <Summary label="Accepted" value={filtered.filter(a => a.status === 'ACCEPT').length} color="bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400" />
            <Summary label="Rejected" value={filtered.filter(a => a.status === 'REJECT').length} color="bg-red-100 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400" />
            <Summary label="Pending" value={filtered.filter(a => a.status === 'PENDING').length} color="bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400" />
          </div>
        </CardContent>
      </Card>

      {/* Transaksi List */}
      {loading && <div className="text-xs sm:text-sm text-muted-foreground px-3 sm:px-4">Memuat transaksi...</div>}
      {!loading && groups.length === 0 && (
        <Card className="border-border/50">
          <CardContent className="py-12 text-center">
            <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-sm sm:text-base font-medium text-muted-foreground">Tidak ada transaksi</p>
            <p className="text-xs sm:text-sm text-muted-foreground mt-2">
              {specificDate ? 'Tidak ada transaksi pada tanggal yang dipilih' : 'Belum ada transaksi untuk periode ini'}
            </p>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4 sm:space-y-5 md:space-y-6">
        {groups.map(([date, list]) => (
          <Card key={date} className="border-border/50">
            <CardHeader className="px-4 sm:px-6 py-4 sm:py-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <CardTitle className="text-base sm:text-lg md:text-xl flex items-center gap-2">
                  <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                  {new Date(date).toLocaleDateString('id-ID', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </CardTitle>
                <Badge variant="outline" className="text-xs sm:text-sm w-fit">
                  {list.length} transaksi
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="px-4 sm:px-6">
              <div className="space-y-2 sm:space-y-3">
                {list.map(a => (
                  <div key={a.id} className="p-3 sm:p-4 border border-border rounded-lg sm:rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30 transition-colors">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-sm sm:text-base">Booking #{a.id}</p>
                        <Badge variant="outline" className="text-[10px] sm:text-xs">
                          User ID: {a.userId}
                        </Badge>
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        Kos ID: {a.kosId}
                      </p>
                      <p className="text-[10px] sm:text-xs text-muted-foreground flex items-center gap-1">
                        <span>📅 {new Date(a.start_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                        <span>→</span>
                        <span>{new Date(a.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </p>
                    </div>
                    <Badge 
                      variant={a.status === 'ACCEPT' ? 'default' : a.status === 'REJECT' ? 'destructive' : 'secondary'}
                      className="w-fit text-xs sm:text-sm"
                    >
                      {a.status === 'ACCEPT' ? '✓ Accepted' : a.status === 'REJECT' ? '✗ Rejected' : '⏳ Pending'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </motion.div>
  )
}

function Summary({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    <div className={`p-3 sm:p-4 border rounded-lg sm:rounded-xl ${color || 'border-border'}`}>
      <p className="text-xs sm:text-sm font-medium mb-1">{label}</p>
      <p className="text-xl sm:text-2xl md:text-3xl font-bold">{value}</p>
    </div>
  )
}
