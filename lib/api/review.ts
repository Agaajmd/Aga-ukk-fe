import { http } from './http'
import type { ReviewItem } from './types'

export async function addReview(kosId: number, comment: string) {
  return http<{ message: string; review: ReviewItem }>(`/review`, { method: 'POST', body: { kosId, comment }, auth: true })
}

export async function listReviews(kosId: number) {
  const res = await http<any>(`/review/kos/${kosId}`)
  const data: ReviewItem[] = Array.isArray(res) ? res : (Array.isArray(res?.data) ? res.data : [])
  return { data }
}

export async function replyReview(id: number, reply: string) {
  return http<{ message: string; review: ReviewItem }>(`/review/${id}/reply`, { method: 'PUT', body: { reply }, auth: true })
}
