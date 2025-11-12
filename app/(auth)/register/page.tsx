"use client"

import type React from "react"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/lib/context/auth-context"
import { useRouter, useSearchParams } from "next/navigation"
import { useToast } from "@/components/ui/enhanced-toast"
import Link from "next/link"
import { Mail, Lock, User } from "lucide-react"

export default function RegisterPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { register } = useAuth()
  const router = useRouter()
  const search = useSearchParams()
  const redirect = search.get("redirect") || ""
  const [role, setRole] = useState<"SOCIETY" | "OWNER">("SOCIETY")
  const [phone, setPhone] = useState("")
  const toast = useToast()

  const isEmailValid = (val: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val)
  const isPasswordValid = (val: string) => typeof val === 'string' && val.length >= 6
  const normalizePhone = (val: string) => val.replace(/[\s()-]/g, '')
  const isPhoneValid = (val: string) => {
    const p = normalizePhone(val)
    // Allow +countrycode or leading 0, total digits (excluding +) 9..15
    const digits = p.replace(/[^0-9]/g, '')
    if (!/^\+?\d+$/.test(p)) return false
    return digits.length >= 9 && digits.length <= 15
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    // Client-side validations (sync with login rules)
    if (!isEmailValid(email)) {
      toast.error('Format email tidak valid')
      return
    }
    if (!isPasswordValid(password)) {
      toast.error('Password minimal 6 karakter')
      return
    }
    if (!isPhoneValid(phone)) {
      toast.error('Nomor telepon tidak valid')
      return
    }
    setIsLoading(true)

    try {
      const cleanPhone = normalizePhone(phone)
      await register(name.trim(), email.trim(), password, cleanPhone, role)
      toast.success("Registrasi berhasil", "Silakan login dengan akun baru Anda.")
      const next = `/login?email=${encodeURIComponent(email)}${redirect ? `&redirect=${encodeURIComponent(redirect)}` : ''}`
      router.push(next)
    } catch (err: any) {
      const msg: string = err?.data?.message || err?.message || 'Gagal registrasi'
      toast.error('Registrasi gagal', msg)
      // Jika email sudah digunakan (409 Conflict atau pesan spesifik), arahkan ke login dengan email terisi
      const isDuplicate = err?.status === 409 || /sudah digunakan|already exists|duplicate/i.test(String(msg))
      if (isDuplicate) {
        setTimeout(() => router.push(`/login?email=${encodeURIComponent(email)}`), 1200)
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4 }}>
      <Card className="border-border/50 shadow-lg">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold">K</span>
            </div>
            <span className="text-xl font-bold">KosFinder</span>
          </div>
          <CardTitle className="text-2xl">Daftar</CardTitle>
          <CardDescription>Buat akun baru untuk memulai pencarian kos</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Daftar Sebagai</label>
              <div className="flex gap-2">
                <Button type="button" variant={role === "SOCIETY" ? "default" : "outline"} className="flex-1" onClick={() => setRole("SOCIETY")}>Society</Button>
                <Button type="button" variant={role === "OWNER" ? "default" : "outline"} className="flex-1" onClick={() => setRole("OWNER")}>Owner</Button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="register-name">Nama Lengkap</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="register-name"
                  name="name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="register-email">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="register-email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="register-phone">Nomor Telepon</label>
              <div className="relative">
                <Input
                  id="register-phone"
                  name="phone"
                  type="tel"
                  placeholder="08123..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pl-3"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="register-password">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="register-password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Loading..." : "Daftar"}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-border text-center space-y-3">
            <Link href={redirect || "/"}>
              <Button variant="ghost" className="bg-transparent w-full">Kembali</Button>
            </Link>
            <p className="text-sm text-muted-foreground">
              Sudah punya akun?{" "}
              <Link href="/login" className="text-primary font-medium hover:underline">
                Masuk di sini
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
