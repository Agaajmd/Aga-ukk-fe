"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/lib/context/auth-context"
import { useRouter, useSearchParams } from "next/navigation"
import { useToast } from "@/components/ui/enhanced-toast"
import Link from "next/link"
import { Mail, Lock } from "lucide-react"

export default function LoginPage() {
  const search = useSearchParams()
  const [email, setEmail] = useState(() => search.get("email") || "")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  // role selector not needed; backend returns role (OWNER/SOCIETY)
  const { login } = useAuth()
  const router = useRouter()
  const redirect = search.get("redirect") || ""
  const toast = useToast()

  const [baseUrl, setBaseUrl] = useState('')
  useEffect(() => {
    setBaseUrl(process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000')
  }, [])

  const validate = () => {
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      toast.error('Format email tidak valid')
      return false
    }
    if (!password || password.length < 6) {
      toast.error('Password minimal 6 karakter')
      return false
    }
    return true
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setIsLoading(true)
    try {
      const u = await login(email.trim(), password)
      toast.success("Berhasil masuk", `Selamat datang, ${u.name}!`)
      const next = redirect || (u.role === 'OWNER' ? '/admin' : '/')
      router.push(next)
    } catch (err: any) {
      const status = err?.status
      const raw = err?.data?.message || err?.message || 'Login gagal'
      let msg = raw
      if (status === 0) msg = 'Tidak dapat terhubung ke server. Pastikan NEXT_PUBLIC_API_BASE benar (' + baseUrl + ')' 
      else if (status === 401) msg = 'Email atau password salah'
      else if (status === 404) msg = 'Endpoint login tidak ditemukan'
      toast.error('Login gagal', msg)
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
          <CardTitle className="text-2xl">Masuk</CardTitle>
          <CardDescription>Selamat datang kembali ke KosFinder</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Backend menentukan role (OWNER/SOCIETY). */}

            <div className="space-y-2" aria-live="polite">
              <label className="text-sm font-medium" htmlFor="login-email">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="login-email"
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

            <div className="space-y-2" aria-live="polite">
              <label className="text-sm font-medium" htmlFor="login-password">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="login-password"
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
              {isLoading ? "Memproses..." : "Masuk"}
            </Button>
            <div className="text-[10px] text-muted-foreground text-center select-none">API: {baseUrl}</div>
          </form>

          <div className="mt-6 pt-6 border-t border-border text-center space-y-3">
            <Link href={redirect || "/"}>
              <Button variant="ghost" className="bg-transparent w-full">Kembali</Button>
            </Link>
            <p className="text-sm text-muted-foreground">
              Belum punya akun?{" "}
              <Link href="/register" className="text-primary font-medium hover:underline">
                Daftar di sini
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
