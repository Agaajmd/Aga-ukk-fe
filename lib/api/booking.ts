import { http } from './http'
import type { BookingItem, BookingStatus } from './types'

export async function createBooking(kosId: number, start_date: string, end_date: string) {
  try {
    console.log('[BookingApi] Creating booking:', { kosId, start_date, end_date })
    const res = await http<any>(`/booking`, { method: 'POST', body: { kosId, start_date, end_date }, auth: true })
    console.log('[BookingApi] Create booking response:', res)
    
    // Normalize response: { message, booking } or { message, data: booking }
    const message = res?.message || 'Booking created successfully'
    const booking: BookingItem | undefined = res?.booking || res?.data?.booking || res?.data
    
    return { message, booking } as { message: string; booking?: BookingItem }
  } catch (error: any) {
    console.error('[BookingApi] createBooking error:', error)
    // Extract error message from response
    const errorMessage = error?.response?.data?.message || error?.message || 'Gagal mengajukan pemesanan'
    throw new Error(errorMessage)
  }
}

export async function myBookings() {
  try {
    console.log('[BookingApi] Fetching my bookings')
    const res = await http<any>(`/booking/my`, { auth: true })
    console.log('[BookingApi] My bookings response:', res)
    
    // Normalize response: Array, { data: [] }, { bookings: [] }, etc.
    let data: BookingItem[] = []
    if (Array.isArray(res)) {
      data = res
    } else if (Array.isArray(res?.data)) {
      data = res.data
    } else if (Array.isArray(res?.bookings)) {
      data = res.bookings
    }
    
    return { data } as { data: BookingItem[] }
  } catch (error: any) {
    console.error('[BookingApi] myBookings error:', error)
    return { data: [] }
  }
}

export async function ownerBookings() {
  try {
    console.log('[BookingApi] Fetching owner bookings')
    const res = await http<any>(`/booking/kos`, { auth: true })
    console.log('[BookingApi] Owner bookings response:', res)
    
    // Normalize response: Array, { data: [] }, { bookings: [] }, etc.
    let data: BookingItem[] = []
    if (Array.isArray(res)) {
      data = res
    } else if (Array.isArray(res?.data)) {
      data = res.data
    } else if (Array.isArray(res?.bookings)) {
      data = res.bookings
    }
    
    return { data } as { data: BookingItem[] }
  } catch (error: any) {
    console.error('[BookingApi] ownerBookings error:', error)
    return { data: [] }
  }
}

export async function updateBookingStatus(id: number, status: BookingStatus) {
  try {
    console.log('[BookingApi] Updating booking status:', { id, status })
    
    // Normalize status: backend expects ACCEPT/REJECT (without ED suffix)
    let normalizedStatus = status
    if (status === 'ACCEPT' || status === 'ACCEPTED') {
      normalizedStatus = 'ACCEPT'
    } else if (status === 'REJECT' || status === 'REJECTED') {
      normalizedStatus = 'REJECT'
    }
    
    console.log('[BookingApi] Normalized status:', normalizedStatus)
    const res = await http<any>(`/booking/${id}/status`, { method: 'PATCH', body: { status: normalizedStatus }, auth: true })
    console.log('[BookingApi] Update status response:', res)
    
    // Normalize response
    const message = res?.message || 'Status booking berhasil diperbarui'
    const booking: BookingItem | undefined = res?.booking || res?.data?.booking || res?.data
    
    return { message, booking } as { message: string; booking?: BookingItem }
  } catch (error: any) {
    console.error('[BookingApi] updateBookingStatus error:', error)
    const errorMessage = error?.response?.data?.message || error?.message || 'Gagal memperbarui status booking'
    throw new Error(errorMessage)
  }
}

export async function deleteBooking(id: number) {
  return http<{ message: string }>(`/booking/${id}`, { method: 'DELETE', auth: true })
}

// GET /booking/:id/invoice - Generate invoice for SOCIETY (only ACCEPT status)
export async function getInvoice(id: number) {
  try {
    console.log('[BookingApi] Fetching invoice for booking:', id)
    const res = await http<any>(`/booking/${id}/invoice`, { auth: true })
    console.log('[BookingApi] Invoice response:', res)
    return res
  } catch (error: any) {
    console.error('[BookingApi] getInvoice error:', error)
    throw new Error(error?.message || 'Gagal mengambil invoice')
  }
}

// GET /booking/history/user - User history with stats and pagination
interface UserHistoryParams {
  status?: 'PENDING' | 'ACCEPT' | 'REJECT'
  page?: number
  limit?: number
}

export async function userHistory(params?: UserHistoryParams) {
  try {
    const queryParams = new URLSearchParams()
    if (params?.status) queryParams.append('status', params.status)
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    
    const queryString = queryParams.toString()
    const url = `/booking/history/user${queryString ? `?${queryString}` : ''}`
    
    console.log('[BookingApi] Fetching user history:', url)
    const res = await http<any>(url, { auth: true })
    console.log('[BookingApi] User history response:', res)
    
    return {
      bookings: res?.bookings || res?.data || [],
      stats: res?.stats || { total: 0, pending: 0, accepted: 0, rejected: 0 },
      pagination: res?.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 }
    }
  } catch (error: any) {
    console.error('[BookingApi] userHistory error:', error)
    return {
      bookings: [],
      stats: { total: 0, pending: 0, accepted: 0, rejected: 0 },
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 }
    }
  }
}

// GET /booking/history/admin - Owner history with stats, pagination, and search
interface AdminHistoryParams {
  status?: 'PENDING' | 'ACCEPT' | 'REJECT'
  page?: number
  limit?: number
  search?: string
}

export async function adminHistory(params?: AdminHistoryParams) {
  try {
    const queryParams = new URLSearchParams()
    if (params?.status) queryParams.append('status', params.status)
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.search) queryParams.append('search', params.search)
    
    const queryString = queryParams.toString()
    const url = `/booking/history/admin${queryString ? `?${queryString}` : ''}`
    
    console.log('[BookingApi] Fetching admin history:', url)
    const res = await http<any>(url, { auth: true })
    console.log('[BookingApi] Admin history response:', res)
    
    return {
      bookings: res?.bookings || res?.data || [],
      stats: res?.stats || { total: 0, pending: 0, accepted: 0, rejected: 0 },
      pagination: res?.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 }
    }
  } catch (error: any) {
    console.error('[BookingApi] adminHistory error:', error)
    return {
      bookings: [],
      stats: { total: 0, pending: 0, accepted: 0, rejected: 0 },
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 }
    }
  }
}
