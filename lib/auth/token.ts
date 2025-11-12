// Lightweight token manager with in-memory storage and optional persistence
let token: string | null = null
let tokenProvider: (() => string | null) | null = null

export function setToken(value: string | null, persist: boolean = false) {
  token = value
  try {
    const storage = typeof window !== 'undefined' ? window.localStorage : undefined
    if (persist && storage) {
      if (value) storage.setItem('auth_token', value)
      else storage.removeItem('auth_token')
    }
  } catch {}
}

export function getToken(): string | null {
  if (tokenProvider) {
    try { return tokenProvider() } catch { /* ignore */ }
  }
  if (token) return token
  try {
    const storage = typeof window !== 'undefined' ? window.localStorage : undefined
    return storage?.getItem('auth_token') || null
  } catch {
    return null
  }
}

export function clearToken() {
  token = null
  try {
    const storage = typeof window !== 'undefined' ? window.localStorage : undefined
    storage?.removeItem('auth_token')
  } catch {}
}

export function setTokenProvider(fn: () => string | null) {
  tokenProvider = fn
}
