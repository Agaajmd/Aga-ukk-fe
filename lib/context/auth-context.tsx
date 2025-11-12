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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // bootstrap from token
  useEffect(() => {
    (async () => {
      const t = getToken()
      if (!t) { setLoading(false); return }
      try {
        const { user: apiUser } = await AuthApi.me()
        setUser(mapApiUser(apiUser))
      } catch {
        clearToken()
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    let res: any
    try {
      res = await AuthApi.login(email, password)
    } catch (err: any) {
      const message = err?.data?.message || err?.message || 'Login gagal'
      throw Object.assign(new Error(message), { status: err?.status, data: err?.data })
    }
    const token = res?.token
    if (!token) {
      throw Object.assign(new Error('Login gagal: token tidak ditemukan dari server'), { status: 500, data: res })
    }
    setToken(token, true)
    let apiUser = res?.user
    if (!apiUser) {
      // Fallback to /auth/me if login response doesn't include user
      try {
        const me = await AuthApi.me()
        apiUser = me.user
      } catch (err: any) {
        throw Object.assign(new Error('Login berhasil namun gagal memuat profil'), { status: err?.status, data: err?.data })
      }
    }
    const mapped = mapApiUser(apiUser)
    setUser(mapped)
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
  }, [])

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev))
  }, [])

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, updateUser, loading }}>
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
    avatar: '/placeholder.svg?height=40&width=40',
  }
}

