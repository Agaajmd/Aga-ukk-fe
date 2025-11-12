import { http } from './http'
import type { ApiUser } from './types'

export async function listUsers() {
  return http<{ data: ApiUser[] }>(`/user`)
}

export async function getUser(id: number) {
  return http<{ data: ApiUser }>(`/user/${id}`)
}

export async function updateMe(body: Partial<ApiUser> & { password?: string }) {
  return http<{ message: string; user: ApiUser }>(`/user/update`, { method: 'PUT', body, auth: true })
}

export async function deleteUser(id: number) {
  return http<{ message: string }>(`/user/${id}`, { method: 'DELETE' })
}
