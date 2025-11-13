// Shared API types reflecting the provided backend contract

export type Role = 'OWNER' | 'SOCIETY'
export type Gender = 'MALE' | 'FEMALE' | 'ALL'

export interface ApiUser {
  id: number
  name: string
  email: string
  role: Role
  phone?: string
}

export interface AuthLoginResponse {
  message: string
  token: string
  role: Role
  user: ApiUser
}

export interface RegisterBody {
  name: string
  email: string
  password: string
  phone: string
  role: Role
}

export interface KosItem {
  id: number
  name: string
  address: string
  price_per_month: number
  gender: Gender
  userId: number
  // Optional associations when backend includes relations on GET /kos
  images?: KosImage[]
  facilities?: FacilityItem[]
  reviews?: ReviewItem[]
}

export interface KosImage {
  id: number
  kosId: number
  file: string
}

export interface FacilityItem {
  id: number
  kosId: number
  facility: string
}

export interface ReviewItem {
  id: number
  kosId: number
  userId: number
  comment: string
  reply?: string
  createdAt?: string
  // Backend might include user object
  user?: {
    id: number
    name: string
    email?: string
  }
}

export type BookingStatus = 'PENDING' | 'ACCEPT' | 'REJECT' | 'ACCEPTED' | 'REJECTED'

export interface BookingItem {
  id: number
  kosId: number
  userId: number
  start_date: string
  end_date: string
  status: BookingStatus
}
