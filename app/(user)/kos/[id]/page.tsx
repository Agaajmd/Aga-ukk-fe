"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/context/auth-context"
import { useToast } from "@/components/ui/enhanced-toast"
import { KosApi, BookingApi, ReviewApi } from "@/lib/api"
import { MapPin, Heart, Home as HomeIcon, Wifi, ChevronLeft, ChevronRight, MessageSquare, Send, User } from "lucide-react"
import type { ReviewItem } from "@/lib/api/types"

export default function KosDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toggleSaved, user, isAuthenticated } = useAuth()
  const toast = useToast()

  const [kos, setKos] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [bookingLoading, setBookingLoading] = useState(false)
  
  // Review states
  const [reviews, setReviews] = useState<ReviewItem[]>([])
  const [displayedReviews, setDisplayedReviews] = useState<ReviewItem[]>([])
  const [reviewComment, setReviewComment] = useState("")
  const [reviewLoading, setReviewLoading] = useState(false)
  const [loadingReviews, setLoadingReviews] = useState(false)
  const [showAllReviews, setShowAllReviews] = useState(false)
  
  // Booking date states
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [showDatePicker, setShowDatePicker] = useState(false)

  const kosId = String(params.id)

  useEffect(() => {
    const loadKos = async () => {
      try {
        setLoading(true)
        console.log('[KosDetail] Loading kos ID:', kosId)
        
        const response = await KosApi.getKos(Number(kosId))
        console.log('[KosDetail] API Response:', response)
        
        if (response.data) {
          setKos(response.data)
          console.log('[KosDetail] Kos data set:', response.data)
        } else {
          console.warn('[KosDetail] No data in response')
          toast.error("Kos tidak ditemukan")
          setTimeout(() => router.push("/search"), 2000)
        }
      } catch (error) {
        console.error("[KosDetail] Error:", error)
        toast.error("Gagal memuat data kos")
        setTimeout(() => router.push("/search"), 2000)
      } finally {
        setLoading(false)
      }
    }

    if (kosId) loadKos()
  }, [kosId, router, toast])

  // Load reviews
  useEffect(() => {
    const loadReviews = async () => {
      if (!kosId) return
      setLoadingReviews(true)
      try {
        console.log('[KosDetail] Loading reviews for kosId:', kosId)
        const { data } = await ReviewApi.listReviews(Number(kosId))
        console.log('[KosDetail] Reviews loaded:', data)
        const reviewsArray = Array.isArray(data) ? data : []
        setReviews(reviewsArray)
        console.log('[KosDetail] Reviews state set:', reviewsArray.length, 'items')
      } catch (error) {
        console.error('[KosDetail] Error loading reviews:', error)
        setReviews([])
      } finally {
        setLoadingReviews(false)
      }
    }
    if (kosId) loadReviews()
  }, [kosId])

  // Update displayed reviews when reviews or showAllReviews changes
  useEffect(() => {
    if (showAllReviews) {
      setDisplayedReviews(reviews)
    } else {
      setDisplayedReviews(reviews.slice(0, 3))
    }
  }, [reviews, showAllReviews])

  const handleBooking = async () => {
    if (!isAuthenticated) {
      toast.error("Silakan login terlebih dahulu")
      router.push("/login")
      return
    }

    // Validate date selection
    if (!startDate || !endDate) {
      toast.error("Pilih tanggal mulai dan selesai terlebih dahulu")
      setShowDatePicker(true)
      return
    }

    const start = new Date(startDate)
    const end = new Date(endDate)
    
    if (start >= end) {
      toast.error("Tanggal selesai harus setelah tanggal mulai")
      return
    }

    if (start < new Date()) {
      toast.error("Tanggal mulai tidak boleh di masa lalu")
      return
    }

    try {
      setBookingLoading(true)
      console.log('[Booking] Creating booking with dates:', { startDate, endDate })
      
      await BookingApi.createBooking(
        Number(kosId),
        startDate,
        endDate
      )
      
      toast.success("Berhasil mengajukan pemesanan!")
      router.push("/profile")
    } catch (error: any) {
      console.error("[Booking] Error:", error)
      toast.error(error?.message || "Gagal mengajukan pemesanan")
    } finally {
      setBookingLoading(false)
    }
  }

  const handleSaveToggle = () => {
    if (!isAuthenticated) {
      toast.error("Silakan login terlebih dahulu")
      router.push("/login")
      return
    }
    toggleSaved(Number(kosId))
    const isSaved = user?.savedKos?.includes(Number(kosId))
    toast.success(isSaved ? "Dihapus dari favorit" : "Ditambahkan ke favorit")
  }

  const handleSubmitReview = async () => {
    if (!isAuthenticated) {
      toast.error("Silakan login terlebih dahulu")
      router.push("/login")
      return
    }

    if (!reviewComment.trim()) {
      toast.error("Review tidak boleh kosong")
      return
    }

    setReviewLoading(true)
    try {
      console.log('[KosDetail] Submitting review for kosId:', kosId, 'comment:', reviewComment)
      const response = await ReviewApi.addReview(Number(kosId), reviewComment)
      console.log('[KosDetail] Review submitted:', response)
      toast.success("Review berhasil ditambahkan")
      setReviewComment("")
      
      // Reload reviews
      console.log('[KosDetail] Reloading reviews...')
      const { data } = await ReviewApi.listReviews(Number(kosId))
      const reviewsArray = Array.isArray(data) ? data : []
      setReviews(reviewsArray)
      console.log('[KosDetail] Reviews reloaded:', reviewsArray.length, 'items')
    } catch (error: any) {
      console.error("[KosDetail] Error submitting review:", error)
      toast.error(error?.message || "Gagal menambahkan review")
    } finally {
      setReviewLoading(false)
    }
  }

  if (!kos && !loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Kos tidak ditemukan</h1>
          <p className="text-muted-foreground">Kos yang Anda cari tidak tersedia</p>
          <Link href="/search">
            <Button className="gap-2">
              <ChevronLeft size={16} />
              Kembali ke Pencarian
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  if (!kos) return null

  const name = kos.name || 'Kos'
  const address = kos.address || 'Alamat tidak tersedia'
  
  let price = 0
  if (typeof kos.price_per_month === 'string') {
    price = parseInt(kos.price_per_month.replace(/[^0-9]/g, ''), 10) || 0
  } else {
    price = Number(kos.price_per_month) || 0
  }
  
  const gender = kos.gender || 'ALL'
  const description = kos.description || 'Kos ini memiliki lokasi strategis dan fasilitas lengkap untuk kenyamanan Anda.'
  const availableRooms = kos.available_rooms ?? 5
  
  // Handle images with proper URL construction
  const BASE_URL = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'
  const toImageUrl = (imgPath?: string) => {
    if (!imgPath) return '/images/no-image.png'
    // If already absolute URL, return as is
    if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) {
      return imgPath
    }
    // If relative path, construct full URL
    const cleanPath = imgPath.startsWith('/') ? imgPath : `/${imgPath}`
    return `${BASE_URL}${cleanPath}`
  }
  
  const images = Array.isArray(kos.images) ? kos.images : []
  const hasImages = images.length > 0
  
  // Get current image with proper URL
  let currentImage = '/images/no-image.png'
  if (hasImages && images[currentImageIndex]) {
    const img = images[currentImageIndex]
    currentImage = toImageUrl(img.url || img.file)
  }
  
  console.log('[KosDetail] Images:', images)
  console.log('[KosDetail] Current image URL:', currentImage)
  
  const facilitiesRaw = Array.isArray(kos.facilities) ? kos.facilities : []
  const facilities = facilitiesRaw
    .map((f: any) => f.facility || f)
    .filter((f: string, i: number, arr: string[]) => arr.indexOf(f) === i)

  const numericKosId = Number(kosId)
  const isSaved = user?.savedKos?.includes(numericKosId)

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        <Link href="/search" className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border/30 hover:bg-muted/50 transition-all">
          <ChevronLeft size={16} />
          <span>Kembali ke Pencarian</span>
        </Link>
        
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="overflow-hidden rounded-3xl border shadow-sm">
              <CardContent className="p-0">
                <div className="relative aspect-video bg-muted group">
                  <img 
                    src={currentImage} 
                    alt={name} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.src = '/images/no-image.png'
                    }}
                  />
                  
                  {hasImages && images.length > 1 && (
                    <>
                      <button
                        onClick={() => setCurrentImageIndex(prev => prev === 0 ? images.length - 1 : prev - 1)}
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-3 rounded-full transition-all opacity-0 group-hover:opacity-100"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <button
                        onClick={() => setCurrentImageIndex(prev => prev === images.length - 1 ? 0 : prev + 1)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-3 rounded-full transition-all opacity-0 group-hover:opacity-100"
                      >
                        <ChevronRight size={20} />
                      </button>
                      
                      <div className="absolute bottom-4 right-4 bg-black/60 text-white px-4 py-2 rounded-full text-sm">
                        {currentImageIndex + 1} / {images.length}
                      </div>
                    </>
                  )}
                </div>
                
                {hasImages && images.length > 1 && (
                  <div className="p-4 flex gap-3 overflow-x-auto">
                    {images.map((img: any, idx: number) => {
                      const thumbUrl = toImageUrl(img.url || img.file)
                      return (
                        <button
                          key={idx}
                          onClick={() => setCurrentImageIndex(idx)}
                          className={`relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                            idx === currentImageIndex ? 'border-primary ring-2 ring-primary/20' : 'border-border/20 opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img 
                            src={thumbUrl} 
                            alt={`${name} ${idx + 1}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement
                              target.src = '/images/no-image.png'
                            }}
                          />
                        </button>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-3xl border shadow-sm">
              <CardContent className="p-8 space-y-5">
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold mb-3 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    {name}
                  </h1>
                  <div className="flex items-start gap-2 text-muted-foreground mb-4">
                    <MapPin size={20} className="flex-shrink-0 mt-0.5 text-primary" />
                    <span>{address}</span>
                  </div>
                  <Badge 
                    variant={gender === 'MALE' ? 'default' : gender === 'FEMALE' ? 'secondary' : 'outline'}
                    className="text-sm px-4 py-1.5 rounded-full"
                  >
                    {gender === 'MALE' ? '🚹 Khusus Putra' : gender === 'FEMALE' ? '🚺 Khusus Putri' : '👥 Campur'}
                  </Badge>
                </div>
                
                <div className="border-t pt-5">
                  <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
                    <HomeIcon size={20} className="text-primary" />
                    Deskripsi
                  </h2>
                  <p className="text-muted-foreground whitespace-pre-line leading-relaxed">{description}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border shadow-sm">
              <CardContent className="p-8">
                <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
                  <Wifi size={20} className="text-primary" />
                  Fasilitas
                </h2>
                {facilities.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {facilities.map((facility: string, i: number) => (
                      <div 
                        key={i}
                        className="flex items-center gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/10 hover:bg-primary/10 transition-colors"
                      >
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                          <Wifi size={18} className="text-primary" />
                        </div>
                        <span className="font-medium">{facility}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm text-center py-8 bg-muted/20 rounded-2xl">
                    Belum ada fasilitas yang ditambahkan
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Reviews Section */}
            <Card className="rounded-3xl border shadow-sm">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <MessageSquare size={20} className="text-primary" />
                    Ulasan & Review
                    {reviews.length > 0 && (
                      <span className="text-sm font-normal text-muted-foreground ml-2">
                        ({reviews.length} ulasan)
                      </span>
                    )}
                  </h2>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      setLoadingReviews(true)
                      try {
                        const { data } = await ReviewApi.listReviews(Number(kosId))
                        setReviews(Array.isArray(data) ? data : [])
                        toast.success("Review diperbarui")
                      } catch (error) {
                        toast.error("Gagal memuat review")
                      } finally {
                        setLoadingReviews(false)
                      }
                    }}
                    disabled={loadingReviews}
                  >
                    {loadingReviews ? "Memuat..." : "Refresh"}
                  </Button>
                </div>

                {/* Add Review Form */}
                {isAuthenticated ? (
                  <div className="mb-6 p-5 bg-primary/5 rounded-2xl border border-primary/10">
                    <h3 className="font-semibold mb-3 text-sm">Tulis Review Anda</h3>
                    <textarea
                      placeholder="Bagikan pengalaman Anda tentang kos ini..."
                      value={reviewComment}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setReviewComment(e.target.value)}
                      className="w-full min-h-[100px] mb-3 px-4 py-3 rounded-xl border border-input bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={reviewLoading}
                    />
                    <Button 
                      onClick={handleSubmitReview}
                      disabled={reviewLoading || !reviewComment.trim()}
                      className="w-full gap-2"
                    >
                      {reviewLoading ? (
                        <>
                          <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                          Mengirim...
                        </>
                      ) : (
                        <>
                          <Send size={16} />
                          Kirim Review
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="mb-6 p-5 bg-muted/20 rounded-2xl border border-border/10 text-center">
                    <p className="text-sm text-muted-foreground mb-3">Login untuk memberikan review</p>
                    <Button onClick={() => router.push("/login")} variant="outline" size="sm">
                      Login Sekarang
                    </Button>
                  </div>
                )}

                {/* Reviews List */}
                {loadingReviews ? (
                  <div className="text-center py-8">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                    <p className="text-sm text-muted-foreground mt-3">Memuat review...</p>
                  </div>
                ) : reviews.length > 0 ? (
                  <div className="space-y-4">
                    {displayedReviews.map((review) => {
                      const userName = review.user?.name || `User #${review.userId}`
                      return (
                        <div key={review.id} className="p-5 border border-border/20 rounded-2xl hover:bg-muted/20 transition-colors">
                          <div className="flex items-start gap-3 mb-3">
                            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                              <User size={18} className="text-primary" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-1">
                                <p className="font-semibold">{userName}</p>
                                {review.createdAt && (
                                  <p className="text-xs text-muted-foreground">
                                    {new Date(review.createdAt).toLocaleDateString('id-ID', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric'
                                    })}
                                  </p>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                                {review.comment}
                              </p>
                            </div>
                          </div>
                          
                          {/* Owner Reply */}
                          {review.reply && (
                            <div className="ml-8 mt-3 p-4 bg-secondary/10 border-l-2 border-secondary rounded-lg">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="secondary" className="text-xs">Balasan Owner</Badge>
                              </div>
                              <p className="text-sm leading-relaxed whitespace-pre-line">{review.reply}</p>
                            </div>
                          )}
                        </div>
                      )
                    })}
                    
                    {/* Show More/Less Button */}
                    {reviews.length > 3 && (
                      <div className="text-center pt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowAllReviews(!showAllReviews)}
                          className="gap-2"
                        >
                          {showAllReviews ? (
                            <>
                              Tampilkan Lebih Sedikit
                              <ChevronLeft size={16} className="rotate-90" />
                            </>
                          ) : (
                            <>
                              Lihat {reviews.length - 3} Review Lainnya
                              <ChevronRight size={16} className="rotate-90" />
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-muted/10 rounded-2xl">
                    <MessageSquare size={48} className="mx-auto mb-4 text-muted-foreground opacity-50" />
                    <p className="text-muted-foreground font-medium">Belum ada review</p>
                    <p className="text-sm text-muted-foreground mt-2">Jadilah yang pertama memberikan review!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24 rounded-3xl border shadow-sm">
              <CardContent className="p-8 space-y-6">
                <div className="text-center pb-6 border-b">
                  <p className="text-sm text-muted-foreground mb-2">Harga per Bulan</p>
                  <p className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    Rp {price.toLocaleString('id-ID')}
                  </p>
                </div>

                <div className="bg-muted/20 rounded-2xl p-5 border border-border/10">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-muted-foreground">Kamar Tersedia</span>
                    <div className="flex items-center gap-2">
                      <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${
                        availableRooms > 5 ? 'bg-green-500' : 
                        availableRooms > 0 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}></div>
                      <span className={`font-bold text-lg ${
                        availableRooms > 5 ? 'text-green-600' : 
                        availableRooms > 0 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {availableRooms} kamar
                      </span>
                    </div>
                  </div>
                </div>

                {/* Date Picker Section */}
                <div className="space-y-4">
                  <button
                    onClick={() => setShowDatePicker(!showDatePicker)}
                    className="w-full p-4 border-2 border-dashed rounded-2xl hover:border-primary transition-all text-left"
                  >
                    <p className="text-sm font-medium text-muted-foreground mb-2">
                      📅 Pilih Periode Sewa
                    </p>
                    {startDate && endDate ? (
                      <div className="space-y-1">
                        <p className="text-sm"><span className="font-semibold">Mulai:</span> {new Date(startDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                        <p className="text-sm"><span className="font-semibold">Selesai:</span> {new Date(endDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                        <p className="text-xs text-primary font-medium mt-2">
                          ⏱ Durasi: {Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24))} hari
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Klik untuk memilih tanggal</p>
                    )}
                  </button>

                  {showDatePicker && (
                    <div className="space-y-3 p-4 bg-muted/20 rounded-2xl border">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground block mb-2">
                          Tanggal Mulai
                        </label>
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-3 rounded-xl border border-border focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground block mb-2">
                          Tanggal Selesai
                        </label>
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          min={startDate || new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-3 rounded-xl border border-border focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        />
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => setShowDatePicker(false)}
                      >
                        Tutup
                      </Button>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <Button 
                    className="w-full h-14 text-base gap-2 rounded-2xl shadow-lg" 
                    disabled={availableRooms === 0 || bookingLoading || !startDate || !endDate}
                    onClick={handleBooking}
                  >
                    {availableRooms === 0 ? (
                      '🔒 Kamar Penuh'
                    ) : !startDate || !endDate ? (
                      '📅 Pilih Tanggal Dulu'
                    ) : (
                      <>
                        <HomeIcon size={20} />
                        Ajukan Sewa Sekarang
                      </>
                    )}
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="w-full h-14 text-base gap-2 rounded-2xl border-2"
                    onClick={handleSaveToggle}
                  >
                    <Heart 
                      size={20} 
                      className={isSaved ? "fill-red-500 text-red-500" : ""}
                    />
                    {isSaved ? "Hapus dari Favorit" : "Simpan ke Favorit"}
                  </Button>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-xs text-center text-muted-foreground leading-relaxed">
                    💡 Setelah mengajukan sewa, pemilik akan menghubungi Anda untuk konfirmasi
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
