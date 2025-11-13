import { getToken } from '@/lib/auth/token'

export interface HttpError extends Error {
  status: number
  data?: any
}

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

interface RequestOptions {
  method?: Method
  body?: any
  headers?: Record<string, string>
  auth?: boolean
  formData?: boolean
}

export async function http<T = any>(path: string, opts: RequestOptions = {}): Promise<T> {
  const url = `${BASE_URL}${path}`
  const headers: Record<string,string> = opts.headers ? { ...opts.headers } : {}
  if (opts.auth) {
    const token = getToken()
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
      console.log('[HTTP] Added auth token to request')
    } else {
      console.warn('[HTTP] Auth required but no token found!')
    }
  }
  let body: BodyInit | undefined
  if (opts.formData && opts.body instanceof FormData) {
    body = opts.body // browser will set content-type automatically
  } else if (opts.body !== undefined) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json'
    body = JSON.stringify(opts.body)
  }
  
  console.log('[HTTP] Request:', {
    url,
    method: opts.method || 'GET',
    hasAuth: !!headers['Authorization'],
    body: opts.body
  })
  
  let res: Response
  try {
    res = await fetch(url, { method: opts.method || 'GET', headers, body })
  } catch (e: any) {
    console.error('[HTTP] Fetch error:', e)
    const err: HttpError = Object.assign(new Error(`Gagal menghubungi server API. Periksa koneksi atau set NEXT_PUBLIC_API_BASE. Detail: ${e?.message || e}`), { status: 0, data: null })
    throw err
  }
  
  console.log('[HTTP] Response status:', res.status, res.statusText)
  
  let data: any = null
  try { data = await res.json() } catch { data = null }
  
  console.log('[HTTP] Response data:', data)
  
  if (!res.ok) {
    console.error('[HTTP] Request failed:', { status: res.status, data })
    const err: HttpError = Object.assign(new Error(data?.message || `HTTP ${res.status}`), { status: res.status, data })
    throw err
  }
  return data as T
}

export async function safeHttp<T = any>(path: string, opts: RequestOptions = {}): Promise<{ data: T | null; error: HttpError | null }> {
  try {
    const data = await http<T>(path, opts)
    return { data, error: null }
  } catch (e: any) {
    return { data: null, error: e }
  }
}
