"use client"

// Unified CRUD page: listings selection + rooms & facilities management with inline icon actions and confirmation dialogs.
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input" // assuming exists
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogTrigger, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog"
import { Plus, Pencil, Trash2, RefreshCcw, Layers, Settings2 } from "lucide-react"

interface Listing { id: string; title?: string; name?: string }
interface Room { id: string; listingId: string; roomNumber: string; price: number; status: string; createdAt: string }
interface Facility { id: string; listingId: string; name: string; description?: string; createdAt: string }

export default function AdminManagePage() {
  const router = useRouter()
  useEffect(() => { router.replace('/admin') }, [router])
  return null
}
