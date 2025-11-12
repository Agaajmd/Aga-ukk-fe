"use client"

import type React from "react"

import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/enhanced-toast"
import { useAuth } from "@/lib/context/auth-context"
import Link from "next/link"
import { kosListings } from "@/lib/data/kos-data"
import { useEffect } from "react"
import { Mail, Phone, MapPin, Edit2 } from "lucide-react"
import { useState } from "react"
import { BookingApi } from "@/lib/api"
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
  const { user } = useAuth()
  const toast = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  })
  const [applications, setApplications] = useState<BookingItem[]>([])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await BookingApi.myBookings()
        setApplications(data || [])
      } catch {}
    }
    if (user?.id) load()
  }, [user?.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // Note: updateUser function would need to be implemented in auth context
    // For now, just show success message
    toast.success('Berhasil', 'Profil berhasil diperbarui')
    setIsEditing(false)
  }

  return (
    <motion.div initial="hidden" animate="show" variants={container} className="space-y-8 py-8">
      {/* Profile Header */}
      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="flex-1">
                <div className="flex items-start gap-4">
                  <img
                    src={user?.avatar || "/placeholder.svg?height=100&width=100&query=user-profile"}
                    alt={user?.name}
                    className="w-24 h-24 rounded-full"
                  />
                  <div className="flex-1">
                    <h1 className="text-2xl font-bold">{user?.name}</h1>
                    <p className="text-muted-foreground text-sm">{user?.email}</p>
                    <div className="flex gap-4 mt-4 text-sm">
                      <span className="px-3 py-1 bg-primary/10 text-primary rounded-full font-medium">User</span>
                      <span className="px-3 py-1 bg-secondary/10 text-secondary rounded-full font-medium">
                        Member sejak 2024
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <Button variant="outline" className="gap-2 bg-transparent" onClick={() => setIsEditing(!isEditing)}>
                <Edit2 size={16} />
                {isEditing ? "Batal" : "Edit Profile"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Edit Profile Form */}
      {isEditing && (
        <motion.div variants={item}>
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Edit Profil</CardTitle>
              <CardDescription>Update informasi pribadi Anda</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Lengkap</Label>
                  <Input id="name" name="name" value={formData.name} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Nomor Telepon</Label>
                  <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} />
                </div>
                <Button type="submit" className="w-full">Simpan Perubahan</Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Quick Stats */}
      <motion.div variants={container} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "Kos Disimpan", value: "8" },
          { label: "Inquiry Aktif", value: "3" },
          { label: "Booked", value: "2" },
        ].map((stat, index) => (
          <motion.div key={index} variants={item}>
            <Card className="border-border/50">
              <CardContent className="pt-6 text-center">
                <div className="text-3xl font-bold text-primary">{stat.value}</div>
                <p className="text-sm text-muted-foreground mt-2">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Saved Kos */}
      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Kos Tersimpan</CardTitle>
              <CardDescription>Kos favorit Anda</CardDescription>
            </div>
            <Button variant="outline" size="sm">
              Lihat Semua
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(user?.savedKos || []).map((savedId) => {
                const k = kosListings.find((x) => x.id === String(savedId))
                if (!k) return null
                return (
                  <div key={savedId} className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{k.name}</p>
                      <p className="text-xs text-muted-foreground">{k.location}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">Rp{k.price.toLocaleString('id-ID')}</p>
                      <Link href={`/kos/${k.id}`}>
                        <Button size="sm" variant="outline" className="mt-1 bg-transparent">Lihat</Button>
                      </Link>
                    </div>
                  </div>
                )
              })}
              {(!user?.savedKos || user.savedKos.length === 0) && (
                <div className="text-sm text-muted-foreground">Belum ada kos tersimpan.</div>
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
            <CardDescription>Semua pengajuan yang pernah Anda kirim</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {applications.map((a) => (
              <div key={a.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div className="text-sm">
                  <div className="font-medium">Kos: {a.kosId}</div>
                  <div className="text-muted-foreground">Status: {a.status}</div>
                  {a.status === 'ACCEPT' && (
                    <Link href={`/receipt/${a.id}`} className="text-primary text-xs underline">Cetak Bukti</Link>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">Mulai: {new Date(a.start_date).toLocaleDateString()}</div>
              </div>
            ))}
            {applications.length === 0 && (
              <div className="text-sm text-muted-foreground">Belum ada pengajuan.</div>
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
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
              <MapPin className="w-5 h-5 text-primary flex-shrink-0" />
              <div>
                <p className="text-sm text-muted-foreground">Alamat</p>
                <p className="font-medium">Jakarta, Indonesia</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
