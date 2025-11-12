import { http } from './http'
import type { BookingItem, BookingStatus } from './types'

export async function createBooking(kosId: number, start_date: string, end_date: string) {
  return http<{ message: string; booking: BookingItem }>(`/booking`, { method: 'POST', body: { kosId, start_date, end_date }, auth: true })
}

export async function myBookings() {
  return http<{ data: BookingItem[] }>(`/booking/my`, { auth: true })
}

export async function ownerBookings() {
  return http<{ data: BookingItem[] }>(`/booking/kos`, { auth: true })
}

export async function updateBookingStatus(id: number, status: BookingStatus) {
  return http<{ message: string; booking: BookingItem }>(`/booking/${id}/status`, { method: 'PATCH', body: { status }, auth: true })
}

export async function deleteBooking(id: number) {
  return http<{ message: string }>(`/booking/${id}`, { method: 'DELETE', auth: true })
}

export async function bookingHistoryByDate(date: string) {
  return http<{ data: BookingItem[] }>(`/booking/history?date=${date}`, { auth: true })
}

export async function bookingHistoryByMonth(month: string, year: string) {
  return http<{ data: BookingItem[] }>(`/booking/history?month=${month}&year=${year}`, { auth: true })
}
