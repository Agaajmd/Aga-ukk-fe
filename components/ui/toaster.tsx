"use client"

import { useToastNotification } from "@/lib/hooks/use-toast-notification"
import { motion, AnimatePresence } from "framer-motion"
import { X, CheckCircle, AlertCircle, Info } from "lucide-react"
import { createContext, useContext } from "react"

interface ToasterContextType {
  addToast: (message: string, type?: "success" | "error" | "info" | "warning") => void
}

const ToasterContext = createContext<ToasterContextType | undefined>(undefined)

export function Toaster() {
  const { toasts, removeToast } = useToastNotification()

  const getIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle size={20} />
      case "error":
        return <AlertCircle size={20} />
      case "info":
        return <Info size={20} />
      default:
        return <Info size={20} />
    }
  }

  const getColors = (type: string) => {
    switch (type) {
      case "success":
        return {
          bg: "bg-green-50 dark:bg-green-950",
          border: "border-green-200 dark:border-green-800",
          text: "text-green-800 dark:text-green-200",
          icon: "text-green-600 dark:text-green-400",
        }
      case "error":
        return {
          bg: "bg-red-50 dark:bg-red-950",
          border: "border-red-200 dark:border-red-800",
          text: "text-red-800 dark:text-red-200",
          icon: "text-red-600 dark:text-red-400",
        }
      case "info":
      default:
        return {
          bg: "bg-blue-50 dark:bg-blue-950",
          border: "border-blue-200 dark:border-blue-800",
          text: "text-blue-800 dark:text-blue-200",
          icon: "text-blue-600 dark:text-blue-400",
        }
    }
  }

  const hasToasts = toasts.length > 0

  return (
    <>
      <AnimatePresence>
        {hasToasts && (
          <motion.div
            className="fixed inset-0 z-50 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="absolute inset-0 bg-black/20" />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="fixed inset-x-0 top-20 z-50 flex justify-center pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => {
            const colors = getColors(toast.type)
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, scale: 0.9, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className={`${colors.bg} ${colors.border} ${colors.text} border rounded-2xl px-5 py-4 shadow-2xl flex items-start gap-3 pointer-events-auto max-w-md mx-4`}
              >
                <div className={colors.icon}>{getIcon(toast.type)}</div>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{toast.message}</p>
                </div>
                <button onClick={() => removeToast(toast.id)} className="text-current hover:opacity-70 transition">
                  <X size={16} />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </>
  )
}

export function useToaster() {
  const context = useContext(ToasterContext)
  if (!context) {
    throw new Error("useToaster must be used within ToasterProvider")
  }
  return context
}
