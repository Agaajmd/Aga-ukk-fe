import { http } from './http'
import type { AuthLoginResponse, RegisterBody, ApiUser } from './types'

export async function register(body: RegisterBody) {
  const res = await http<any>(`/auth/register`, { method: 'POST', body })
  // Normalize shape: either { message, user } or { message, data: { user } }
  const message = res?.message || 'OK'
  const user: ApiUser | undefined = res?.user || res?.data?.user
  return { message, user } as { message: string; user: ApiUser | undefined }
}

export async function login(email: string, password: string) {
  const res = await http<any>(`/auth/login`, { method: 'POST', body: { email, password } })
  // Normalize shape: direct or under data
  const token: string | undefined = res?.token || res?.data?.token
  const user: ApiUser | undefined = res?.user || res?.data?.user
  const role = res?.role || res?.data?.role || user?.role
  const message = res?.message || 'OK'
  return { token, user, role, message } as Partial<AuthLoginResponse> as AuthLoginResponse
}

export async function me() {
  return http<{ user: ApiUser }>(`/auth/me`, { auth: true })
}

export async function getProfile() {
  try {
    console.log('[Auth] getProfile - fetching user profile...')
    // Try /auth/me first (standard JWT endpoint)
    const res = await http<any>(`/auth/me`, { auth: true })
    console.log('[Auth] getProfile response:', res)
    // Normalize: either { user } or { data: user } or direct user object
    const user: ApiUser | undefined = res?.user || res?.data?.user || res?.data || res
    console.log('[Auth] getProfile normalized user:', user)
    return { user } as { user: ApiUser }
  } catch (error) {
    console.error('[Auth] getProfile error:', error)
    throw error
  }
}

export async function updateProfile(data: { name?: string; email?: string; phone?: string; password?: string }) {
  try {
    console.log('[Auth] updateProfile called with data:', data)
    console.log('[Auth] Sending PUT request to /user/update')
    
    const res = await http<any>(`/user/update`, { method: 'PUT', body: data, auth: true })
    console.log('[Auth] updateProfile raw response:', res)
    
    // Response format: { message: "User berhasil diperbarui", user: {...} }
    const message = res?.message || 'Profile updated successfully'
    const user: ApiUser | undefined = res?.user
    
    console.log('[Auth] Extracted message:', message)
    console.log('[Auth] Extracted user:', user)
    
    if (!user) {
      console.warn('[Auth] No user object in response!')
    }
    
    return { message, user } as { message: string; user?: ApiUser }
  } catch (error: any) {
    console.error('[Auth] updateProfile error:', error)
    console.error('[Auth] Error details:', {
      status: error?.status,
      message: error?.message,
      data: error?.data
    })
    throw error
  }
}
