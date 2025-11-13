import { http, safeHttp, type HttpError } from './http'
import type { Gender, KosImage, KosItem, FacilityItem } from './types'

const BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'
const toUrl = (u?: string) => {
  if (!u) return ''
  if (/^https?:\/\//i.test(u)) return u
  const clean = u.startsWith('/') ? u : `/${u}`
  return encodeURI(`${BASE}${clean}`)
}
const priceToNumber = (p: unknown): number => {
  if (typeof p === 'number') return isFinite(p) ? p : 0
  if (typeof p === 'string') {
    const num = parseInt(p.replace(/[^0-9]/g, ''), 10)
    return isFinite(num) ? num : 0
  }
  return 0
}
const normalizeKos = (k: any): KosItem => {
  const images = Array.isArray(k?.images) ? k.images.map((im: any) => ({
    ...im,
    file: toUrl(im?.file || im?.url),
    url: toUrl(im?.url || im?.file)
  })) : []
  return {
    ...k,
    price_per_month: priceToNumber(k?.price_per_month),
    images,
  } as KosItem
}

function pickArray<T = any>(res: any): T[] {
  if (!res) return []
  // Direct array
  if (Array.isArray(res)) return res
  // Common envelope keys
  const keys = ['data', 'kos', 'items', 'results', 'rows', 'list', 'images']
  for (const k of keys) {
    const v = res?.[k]
    if (Array.isArray(v)) return v
  }
  // Object with numeric keys {"0": {...}, "1": {...}}
  const numericValues = Object.keys(res).filter(k => /^\d+$/.test(k)).map(k => (res as any)[k])
  if (numericValues.length > 0 && numericValues.every(v => typeof v === 'object')) return numericValues as T[]
  // Deep search (BFS) up to depth 5
  const isPlausibleKos = (o: any) => o && typeof o === 'object' && ('id' in o) && ('name' in o || 'address' in o || 'price_per_month' in o || 'gender' in o)
  const visited = new Set<any>()
  const queue: any[] = [res]
  let depth = 0
  while (queue.length && depth < 5) {
    const size = queue.length
    for (let i = 0; i < size; i++) {
      const current = queue.shift()
      if (!current || visited.has(current)) continue
      visited.add(current)
      for (const v of Object.values(current)) {
        if (Array.isArray(v)) {
          if (v.length > 0 && typeof v[0] === 'object' && isPlausibleKos(v[0])) return v as T[]
        } else if (v && typeof v === 'object') {
          queue.push(v)
        }
      }
    }
    depth++
  }
  return []
}

function pickItem<T = any>(res: any): T | null {
  if (!res) return null
  if (Array.isArray(res)) return (res[0] ?? null)
  const candidates = [res?.data, res?.kos, res]
  for (const c of candidates) {
    if (c && typeof c === 'object' && !Array.isArray(c)) return c as T
  }
  return null
}

export async function listKos() {
  // Public endpoint per spec
  const { data: res, error } = await safeHttp<any>(`/kos`)
  if (error) {
    console.warn('[KosApi.listKos] request error:', error?.status, error?.message)
  }
  const raw: any[] = pickArray<any>(res)
  if (!raw.length && res) {
    console.info('[KosApi.listKos] fallback extraction raw keys:', Object.keys(res || {}))
  }
  const data: KosItem[] = raw.map(normalizeKos)
  if (!Array.isArray(raw) || raw.length === 0) {
    try {
      console.info('[KosApi.listKos] extracted 0 items. Sample response:', typeof res === 'object' ? JSON.stringify(res).slice(0, 400) + '...' : String(res))
    } catch {}
  }
  return { data }
}

export async function filterKos(gender: Gender) {
  const { data: res } = await safeHttp<any>(`/kos/filter?gender=${gender}`)
  const raw: any[] = pickArray<any>(res)
  const data: KosItem[] = raw.map(normalizeKos)
  return { data }
}

export async function getKos(id: number) {
  const { data: res, error } = await safeHttp<any>(`/kos/${id}`)
  if (error) console.warn('[KosApi.getKos] request error:', error?.status, error?.message)
  const itemRaw: any = pickItem<any>(res)
  const item = itemRaw ? normalizeKos(itemRaw) : null
  return { data: item as KosItem }
}

export async function createKos(form: FormData) {
  // multipart: name, address, price_per_month, gender, images[]
  return http<{ message: string; kos: KosItem; images: KosImage[] }>(`/kos`, { method: 'POST', formData: true, body: form, auth: true })
}

export async function updateKos(id: number, body: Partial<Omit<KosItem, 'id' | 'userId'>>) {
  return http<{ message: string; kos: KosItem }>(`/kos/${id}`, { method: 'PUT', body, auth: true })
}

export async function deleteKos(id: number) {
  return http<{ message: string }>(`/kos/${id}`, { method: 'DELETE', auth: true })
}

// Images
export async function uploadKosImage(kosId: number, image: File) {
  const form = new FormData()
  form.append('image', image)
  return http<{ message: string; image: KosImage }>(`/kos-image/${kosId}`, { method: 'POST', formData: true, body: form, auth: true })
}

export async function listKosImages(kosId: number) {
  const { data: res } = await safeHttp<any>(`/kos-image/${kosId}`)
  const arr: any[] = pickArray<any>(res)
  const data: KosImage[] = arr.map((im) => ({ ...im, file: toUrl(im?.file) }))
  return { data }
}

// Facilities
export async function addFacility(kosId: number, facility: string) {
  return http<{ message: string; facility: FacilityItem }>(`/kos-facility`, { method: 'POST', body: { kosId, facility }, auth: true })
}

export async function updateFacility(id: number, facility: string) {
  return http<{ message: string; facility: FacilityItem }>(`/kos-facility/${id}`, { method: 'PUT', body: { facility }, auth: true })
}

export async function listFacilities(kosId: number) {
  const { data: res } = await safeHttp<any>(`/kos-facility/${kosId}`)
  const data: FacilityItem[] = Array.isArray(res) ? res : (Array.isArray(res?.data) ? res.data : [])
  return { data }
}

export async function deleteFacility(id: number) {
  return http<{ message: string }>(`/kos-facility/${id}`, { method: 'DELETE', auth: true })
}
