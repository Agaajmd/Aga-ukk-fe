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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  // Sync formData dengan user context - always keep updated
  useEffect(() => {
    if (user) {
      console.log('[AdminProfile] Syncing formData with user:', user)
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        password: "",
      })
    }
  }, [user])

  // Load profile from backend - SAMA SEPERTI USER
  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.id) return
      setIsLoadingProfile(true)
      try {
        console.log('[AdminProfile] Loading profile from backend')
        // Try to refresh from backend if needed
        try {
          const { user: profileUser } = await AuthApi.getProfile()
          if (profileUser) {
            console.log('[AdminProfile] Profile refreshed from backend:', profileUser)
            // Update form data with fresh data
            setFormData({
              name: profileUser.name || "",
              email: profileUser.email || "",
              phone: profileUser.phone || "",
              password: "",
            })
          }
        } catch (error) {
          console.warn('[AdminProfile] Could not refresh from backend, using cached data:', error)
          // Not critical - we already have user data from context
        }
      } catch (error) {
        console.error('[AdminProfile] Error loading profile:', error)
      } finally {
        setIsLoadingProfile(false)
      }
    }
    loadProfile()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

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
          <Card className="border-border/50">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                <div className="flex-1">
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="flex items-start gap-4">
                    <Avatar className="w-24 h-24 ring-2 ring-primary/20 ring-offset-2">
                      <AvatarImage src={user?.avatar} alt={user?.name} />
                      <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                        {user?.name ? user.name.charAt(0).toUpperCase() : <Shield className="w-10 h-10" />}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h1 className="text-2xl font-bold">{user?.name}</h1>
                      <p className="text-muted-foreground text-sm">{user?.email}</p>
                      <div className="flex gap-2 mt-4 text-sm flex-wrap">
                        <span className="px-3 py-1 bg-primary/10 text-primary rounded-full font-medium">
                          🏠 Pemilik Kos
                        </span>
                        <span className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-xs">
                          Role: {user?.role || 'OWNER'}
                        </span>
                      </div>
                    </div>
                  </div>
                  </motion.div>
                </div>
                <Button 
                  variant="outline" 
                  className="gap-2 bg-transparent" 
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

      {/* Contact Information */}
      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>📞 Informasi Kontak</CardTitle>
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
