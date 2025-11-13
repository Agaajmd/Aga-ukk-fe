import { http } from './http'
import type { ReviewItem } from './types'

export async function addReview(kosId: number, comment: string) {
  return http<{ message: string; review: ReviewItem }>(`/review`, { method: 'POST', body: { kosId, comment }, auth: true })
}

export async function listReviews(kosId: number) {
  try {
    const res = await http<any>(`/review/kos/${kosId}`)
    console.log('[ReviewApi.listReviews] Raw response:', res)
    
    // Handle different response formats
    let data: ReviewItem[] = []
    
    if (Array.isArray(res)) {
      data = res
    } else if (Array.isArray(res?.data)) {
      data = res.data
    } else if (Array.isArray(res?.reviews)) {
      data = res.reviews
    } else if (res && typeof res === 'object') {
      // Try to find array in response
      const possibleKeys = ['data', 'reviews', 'items', 'results']
      for (const key of possibleKeys) {
        if (Array.isArray(res[key])) {
          data = res[key]
          break
        }
      }
    }
    
    console.log('[ReviewApi.listReviews] Extracted reviews:', data)
    return { data }
  } catch (error) {
    console.error('[ReviewApi.listReviews] Error:', error)
    return { data: [] }
  }
}

export async function replyReview(id: number, reply: string) {
  return http<{ message: string; review: ReviewItem }>(`/review/${id}/reply`, { method: 'PUT', body: { reply }, auth: true })
}
