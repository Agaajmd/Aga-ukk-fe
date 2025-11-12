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
