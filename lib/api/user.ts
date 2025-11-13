import { http } from './http'
import type { ApiUser } from './types'

export async function listUsers() {
  return http<{ data: ApiUser[] }>(`/user`)
}

export async function getUser(id: number) {
  return http<{ data: ApiUser }>(`/user/${id}`)
}

export async function updateMe(body: Partial<ApiUser> & { password?: string }) {
  try {
    console.log('[UserApi.updateMe] Sending PUT request to /user/update:', body)
    const res = await http<any>(`/user/update`, { method: 'PUT', body, auth: true })
    console.log('[UserApi.updateMe] PUT response:', res)
    
    // Extract response: { message, user }
    const message = res?.message || 'User berhasil diperbarui'
    const user = res?.user || res?.data?.user || res?.data
    
    return { message, user }
  } catch (error: any) {
    console.error('[UserApi.updateMe] Error:', error)
    throw error
  }
}

export async function deleteUser(id: number) {
  return http<{ message: string }>(`/user/${id}`, { method: 'DELETE' })
}
