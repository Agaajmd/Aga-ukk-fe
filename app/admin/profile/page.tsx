"use client"

import { useEffect, useState } from "react"
import type React from "react"
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useToast } from "@/components/ui/enhanced-toast"
import { useAuth } from "@/lib/context/auth-context"
import { AuthApi } from "@/lib/api"
import { getToken } from "@/lib/auth/token"
import { Edit2, Loader2, CheckCircle, Mail, Phone, Shield, User } from "lucide-react"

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

export default function AdminProfilePage() {
  const { user: contextUser, updateUser } = useAuth()
  const toast = useToast()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })
  
  // State lokal untuk data profile yang di-fetch dari API
  const [profileData, setProfileData] = useState<any>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoadingProfile, setIsLoadingProfile] = useState(true)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  })

  // Gunakan profileData jika ada, fallback ke contextUser
  const user = profileData || contextUser
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  // FETCH PROFILE DATA LANGSUNG DARI API - SIMPLE APPROACH
  useEffect(() => {
    const fetchProfile = async () => {
      console.log('[AdminProfile] ========== FETCHING PROFILE ==========')
      
      const token = getToken()
      if (!token) {
        console.log('[AdminProfile] ❌ No token, redirect to login')
        setIsLoadingProfile(false)
        return
      }
      
      setIsLoadingProfile(true)
      
      try {
        console.log('[AdminProfile] 🔄 Calling GET /auth/me...')
        const response = await AuthApi.getProfile()
        
        console.log('[AdminProfile] 📦 RAW RESPONSE:', response)
        console.log('[AdminProfile] 📦 response.user:', response.user)
        console.log('[AdminProfile] 📦 FULL OBJECT KEYS:', response.user ? Object.keys(response.user) : 'null')
        
        const userData = response.user
        
        console.log('[AdminProfile] ✅ API RESPONSE:', userData)
        console.log('[AdminProfile] 👤 NAME:', userData?.name)
        console.log('[AdminProfile] 👤 FULLNAME:', (userData as any)?.fullName)
        console.log('[AdminProfile] 👤 USERNAME:', (userData as any)?.username)
        console.log('[AdminProfile] 📧 EMAIL:', userData?.email)
        console.log('[AdminProfile] 📱 PHONE:', userData?.phone)
        console.log('[AdminProfile] 🔑 ROLE:', userData?.role)
        console.log('[AdminProfile] 🆔 ID:', userData?.id)
        
        // Try different field names
        const name = userData?.name || (userData as any)?.fullName || (userData as any)?.username || userData?.email?.split('@')[0] || ""
        
        console.log('[AdminProfile] 🎯 FINAL NAME USED:', name)
        
        if (userData) {
          // Set profile data ke state lokal dengan name yang sudah di-resolve
          const finalUserData = {
            ...userData,
            name: name
          }
          
          setProfileData(finalUserData)
          
          // Set form data
          setFormData({
            name: name,
            email: userData.email || "",
            phone: userData.phone || "",
            password: "",
          })
          
          // Update context juga
          updateUser({
            id: userData.id,
            name: name,
            email: userData.email,
            phone: userData.phone,
            role: userData.role,
          })
          
          console.log('[AdminProfile] ✅ Profile data set to state with name:', name)
        }
      } catch (error: any) {
        console.error('[AdminProfile] ❌ ERROR:', error)
        console.error('[AdminProfile] ❌ Message:', error?.message)
        console.error('[AdminProfile] ❌ Stack:', error?.stack)
      } finally {
        setIsLoadingProfile(false)
        console.log('[AdminProfile] ========== FETCH COMPLETE ==========')
      }
    }
    
    fetchProfile()
  }, [])

  // Handle submit - SAMA SEPERTI USER (MENGGUNAKAN PUT /user/update)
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
      console.log('[AdminProfile] Updating profile:', formData)
      
      // Prepare update data - only send password if it's filled
      const updateData: any = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      }
      
      if (formData.password.trim()) {
        updateData.password = formData.password
      }
      
      console.log('[AdminProfile] Calling AuthApi.updateProfile with PUT /user/update...')
      const result = await AuthApi.updateProfile(updateData)
      console.log('[AdminProfile] Update result:', result)
      
      const { message, user: updatedUser } = result
      console.log('[AdminProfile] Message:', message)
      console.log('[AdminProfile] Updated user:', updatedUser)
      
      if (updatedUser) {
        console.log('[AdminProfile] Updating user in context with:', updatedUser)
        updateUser({
          name: updatedUser.name,
          email: updatedUser.email,
          phone: updatedUser.phone,
          role: updatedUser.role,
        })
      } else {
        console.warn('[AdminProfile] No user data returned from API')
      }
      
      toast.success(message || 'Profil berhasil diperbarui')
      setIsEditing(false)
      
      // Clear password field
      setFormData(prev => ({ ...prev, password: "" }))
    } catch (error: any) {
      console.error('[AdminProfile] Error updating profile:', error)
      console.error('[AdminProfile] Error details:', {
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
        <Card className="border-border/50 overflow-hidden">
          {/* Profile Banner */}
          <div className="h-32 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/5 relative">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-50" />
          </div>
          
          <CardContent className="pt-4 sm:pt-5 md:pt-6 pb-6 sm:pb-7 md:pb-8 -mt-12 sm:-mt-14 md:-mt-16 relative px-4 md:px-6">
            <div className="flex flex-col items-start gap-4 sm:gap-5 md:gap-6">
              <motion.div 
                className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 flex-1 w-full"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Avatar className="w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 ring-4 ring-background shadow-xl">
                  <AvatarImage src={user?.avatar} alt={user?.name} />
                  <AvatarFallback className="text-2xl sm:text-3xl md:text-4xl font-bold bg-primary/20 text-primary">
                    {user?.name ? user.name.charAt(0).toUpperCase() : <Shield className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12" />}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2 sm:space-y-2.5 md:space-y-3 pt-0 sm:pt-12 md:pt-16 text-center sm:text-left w-full">
                  {/* Nama Lengkap - Prominent Display */}
                  <div className="space-y-0.5 sm:space-y-1">
                    <div className="flex items-center gap-1.5 sm:gap-2 justify-center sm:justify-start">
                      <User className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-primary" />
                      <span className="text-xs sm:text-sm font-medium text-muted-foreground">Nama Lengkap</span>
                    </div>
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                      {(() => {
                        console.log('[AdminProfile RENDER] 🎨 Rendering name, user object:', user)
                        console.log('[AdminProfile RENDER] 🎨 user?.name value:', user?.name)
                        console.log('[AdminProfile RENDER] 🎨 Showing:', user?.name || "Nama Belum Diatur")
                        return user?.name || "Nama Belum Diatur"
                      })()}
                    </h1>
                  </div>
                  
                  <div className="flex items-center gap-1.5 sm:gap-2 text-muted-foreground justify-center sm:justify-start">
                    <Mail className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="text-xs sm:text-sm">{user?.email}</span>
                  </div>
                  
                  <div className="flex gap-2 flex-wrap justify-center sm:justify-start">
                    <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 text-xs sm:text-sm">
                      🏠 Pemilik Kos
                    </Badge>
                    <Badge variant="outline" className="text-[10px] sm:text-xs">
                      Role: {user?.role || 'OWNER'}
                    </Badge>
                  </div>
                </div>
              </motion.div>
              
              <Button 
                variant="outline" 
                size="sm"
                className="gap-1 sm:gap-2 bg-background/80 backdrop-blur-sm shadow-sm hover:shadow-md transition-all text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 w-full md:w-auto" 
                onClick={() => {
                  if (!isEditing) {
                    // Pre-fill form dengan data user saat mulai edit
                    console.log('[AdminProfile] Edit button clicked, current user:', user)
                    console.log('[AdminProfile] Setting formData to:', {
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
                <Edit2 size={14} className="sm:w-4 sm:h-4" />
                {isEditing ? "Batal" : "Edit Profile"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>        {/* Edit Profile Form */}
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
            </CardContent>
          </Card>
        </motion.div>
        )}
      </AnimatePresence>

      {/* Personal Information */}
      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Informasi Personal
            </CardTitle>
            <CardDescription>Detail informasi pribadi Anda</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Nama Lengkap Card */}
            <motion.div 
              className="flex items-center gap-4 p-5 rounded-xl bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold text-primary uppercase tracking-wider">Nama Lengkap</p>
                <p className="text-lg font-bold mt-1">{user?.name || "Belum diatur"}</p>
              </div>
            </motion.div>
            
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors">
              <Mail className="w-5 h-5 text-primary flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{user?.email}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors">
              <Phone className="w-5 h-5 text-primary flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Telepon</p>
                <p className="font-medium">{user?.phone || "Belum diatur"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
      </motion.div>
    </>
  )
}
