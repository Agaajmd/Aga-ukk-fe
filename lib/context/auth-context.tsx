"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback, useEffect } from "react"
import { AuthApi } from '@/lib/api'
import { setToken, clearToken, getToken } from '@/lib/auth/token'
import type { ApiUser, Role } from '@/lib/api/types'

// Align roles with backend (OWNER, SOCIETY). We keep mapping for legacy.
export type UserRole = Role | 'ADMIN'

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  avatar?: string
  phone?: string
  savedKos?: number[]
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<User>
  register: (name: string, email: string, password: string, phone: string, role: Role) => Promise<void>
  logout: () => void
  updateUser: (updates: Partial<User>) => void
  loading: boolean
  toggleSaved: (kosId: number) => void
  setSaved: (ids: number[]) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const storageKey = (uid?: number) => `savedKos:${uid ?? 'guest'}`
  const loadSaved = (uid?: number): number[] => {
    try {
      const raw = localStorage.getItem(storageKey(uid))
      const arr = raw ? JSON.parse(raw) : []
      return Array.isArray(arr) ? arr.filter((n) => typeof n === 'number') : []
    } catch {
      return []
    }
  }
  const persistSaved = (uid: number | undefined, ids: number[]) => {
    try { localStorage.setItem(storageKey(uid), JSON.stringify(ids)) } catch {}
  }

  // bootstrap from token
  useEffect(() => {
    (async () => {
      console.log('[AuthContext] ========== BOOTSTRAP START ==========')
      const t = getToken()
      console.log('[AuthContext] 🔑 Token exists:', !!t)
      
      if (!t) { 
        console.log('[AuthContext] ❌ No token, skipping bootstrap')
        setLoading(false)
        return 
      }
      
      try {
        console.log('[AuthContext] 🔄 Calling AuthApi.me() to get user...')
        const { user: apiUser } = await AuthApi.me()
        console.log('[AuthContext] ✅ API Response:', apiUser)
        console.log('[AuthContext] 👤 name:', apiUser?.name)
        console.log('[AuthContext] 📧 email:', apiUser?.email)
        console.log('[AuthContext] 🔑 role:', apiUser?.role)
        console.log('[AuthContext] 🆔 id:', apiUser?.id)
        
        const mapped = mapApiUser(apiUser)
        console.log('[AuthContext] 📦 Mapped user:', mapped)
        
        const saved = loadSaved(mapped.id)
        const finalUser = { ...mapped, savedKos: saved }
        
        console.log('[AuthContext] 💾 Setting user to state:', finalUser)
        setUser(finalUser)
        console.log('[AuthContext] ✅ Bootstrap complete, user set!')
      } catch (error: any) {
        console.error('[AuthContext] ❌ Bootstrap error:', error)
        console.error('[AuthContext] ❌ Error message:', error?.message)
        clearToken()
      } finally {
        setLoading(false)
        console.log('[AuthContext] ========== BOOTSTRAP END ==========')
      }
    })()
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    console.log('[AuthContext] ========== LOGIN START ==========')
    console.log('[AuthContext] 📧 Email:', email)
    
    let res: any
    try {
      console.log('[AuthContext] 🔄 Calling AuthApi.login...')
      res = await AuthApi.login(email, password)
      console.log('[AuthContext] ✅ Login API response:', res)
    } catch (err: any) {
      console.error('[AuthContext] ❌ Login API error:', err)
      const message = err?.data?.message || err?.message || 'Login gagal'
      throw Object.assign(new Error(message), { status: err?.status, data: err?.data })
    }
    
    const token = res?.token
    console.log('[AuthContext] 🔑 Token received:', !!token)
    
    if (!token) {
      throw Object.assign(new Error('Login gagal: token tidak ditemukan dari server'), { status: 500, data: res })
    }
    
    setToken(token, true)
    console.log('[AuthContext] 💾 Token saved to localStorage')
    
    let apiUser = res?.user
    console.log('[AuthContext] 👤 User from login response:', apiUser)
    
    if (!apiUser) {
      // Fallback to /auth/me if login response doesn't include user
      console.log('[AuthContext] ⚠️ No user in login response, calling /auth/me...')
      try {
        const me = await AuthApi.me()
        apiUser = me.user
        console.log('[AuthContext] ✅ User from /auth/me:', apiUser)
      } catch (err: any) {
        console.error('[AuthContext] ❌ Failed to get user from /auth/me:', err)
        throw Object.assign(new Error('Login berhasil namun gagal memuat profil'), { status: err?.status, data: err?.data })
      }
    }
    
    console.log('[AuthContext] 📦 Mapping API user...')
    console.log('[AuthContext] 👤 apiUser.name:', apiUser?.name)
    console.log('[AuthContext] 📧 apiUser.email:', apiUser?.email)
    console.log('[AuthContext] 🔑 apiUser.role:', apiUser?.role)
    console.log('[AuthContext] 🆔 apiUser.id:', apiUser?.id)
    
    const mapped = mapApiUser(apiUser)
    console.log('[AuthContext] ✅ Mapped user:', mapped)
    
    const saved = loadSaved(mapped.id)
    const finalUser = { ...mapped, savedKos: saved }
    
    console.log('[AuthContext] 💾 Setting user to state:', finalUser)
    setUser(finalUser)
    console.log('[AuthContext] ✅ Login complete!')
    console.log('[AuthContext] ========== LOGIN END ==========')
    
    return mapped
  }, [])

  const register = useCallback(async (name: string, email: string, password: string, phone: string, role: Role) => {
    try {
      await AuthApi.register({ name, email, password, phone, role })
      // Do NOT auto-login to avoid race/verification issues; UI will redirect to login with email prefilled.
    } catch (err: any) {
      const message = err?.data?.message || err?.message || 'Registrasi gagal'
      const isDuplicate = err?.status === 409 || /sudah digunakan|already exists|duplicate/i.test(String(message))
      throw Object.assign(new Error(message), { status: err?.status, data: err?.data, duplicate: isDuplicate })
    }
  }, [])

  const logout = useCallback(() => {
    clearToken()
    setUser(null)
    // Smooth redirect to home after logout with small delay
    if (typeof window !== 'undefined') {
      // Add smooth transition before redirect
      document.body.style.opacity = '1'
      document.body.style.transition = 'opacity 0.3s ease-out'
      
      setTimeout(() => {
        document.body.style.opacity = '0'
      }, 100)
      
      setTimeout(() => {
        window.location.href = '/'
      }, 400)
    }
  }, [])

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev))
  }, [])

  const toggleSaved = useCallback((kosId: number) => {
    setUser((prev) => {
      if (!prev) return prev
      const current = prev.savedKos || []
      const next = current.includes(kosId)
        ? current.filter((id) => id !== kosId)
        : [...current, kosId]
      persistSaved(prev.id, next)
      return { ...prev, savedKos: next }
    })
  }, [])

  const setSaved = useCallback((ids: number[]) => {
    setUser((prev) => {
      if (!prev) return prev
      persistSaved(prev.id, ids)
      return { ...prev, savedKos: ids }
    })
  }, [])

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, updateUser, loading, toggleSaved, setSaved }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}

function mapApiUser(api: ApiUser): User {
  return {
    id: api.id,
    name: api.name,
    email: api.email,
    role: api.role,
    phone: api.phone,
    avatar: (api as any).avatar || '/images/default-avatar.png',
  }
}

