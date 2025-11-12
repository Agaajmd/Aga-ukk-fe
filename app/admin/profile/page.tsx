"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function RedirectAdminProfile() {
  const router = useRouter()
  useEffect(() => { router.replace('/admin') }, [router])
  return null
}
