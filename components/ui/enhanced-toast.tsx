"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, AlertTriangle, X, Info } from "lucide-react"
import { cn } from "@/lib/utils"

interface Toast {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
}

interface ToastContextType {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
  success: (title: string, message?: string) => void
  error: (title: string, message?: string) => void
  warning: (title: string, message?: string) => void
  info: (title: string, message?: string) => void
}

const ToastContext = React.createContext<ToastContextType | undefined>(undefined)

export function useToast() {
  const context = React.useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

const iconMap = {
  success: Check,
  error: X,
  warning: AlertTriangle,
  info: Info
}

const colorMap = {
  success: "border-green-200 bg-green-50 text-green-800 dark:border-green-700 dark:bg-green-900/20 dark:text-green-300",
  error: "border-red-200 bg-red-50 text-red-800 dark:border-red-700 dark:bg-red-900/20 dark:text-red-300",
  warning: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-300",
  info: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-700 dark:bg-blue-900/20 dark:text-blue-300"
}

const iconColorMap = {
  success: "text-green-600 dark:text-green-400",
  error: "text-red-600 dark:text-red-400", 
  warning: "text-amber-600 dark:text-amber-400",
  info: "text-blue-600 dark:text-blue-400"
}

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const Icon = iconMap[toast.type]

  React.useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id)
    }, toast.duration || 4000)

    return () => clearTimeout(timer)
  }, [toast.id, toast.duration, onRemove])

  return (
    <motion.div
      initial={{ 
        opacity: 0, 
        scale: 0.9, 
        rotateX: -10,
        y: -20
      }}
      animate={{ 
        opacity: 1, 
        scale: 1, 
        rotateX: 0,
        y: 0
      }}
      exit={{ 
        opacity: 0, 
        scale: 0.95, 
        rotateX: 5,
        x: 300
      }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 30,
        mass: 0.8
      }}
      className={cn(
        "relative flex items-start gap-3 p-4 rounded-xl border-2 shadow-lg backdrop-blur-sm",
        "transform-gpu perspective-1000",
        colorMap[toast.type]
      )}
      style={{ transformStyle: "preserve-3d" }}
    >
      {/* Icon */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.1, type: "spring", stiffness: 500 }}
        className={cn(
          "flex items-center justify-center w-8 h-8 rounded-full",
          iconColorMap[toast.type]
        )}
      >
        <Icon className="w-5 h-5" />
      </motion.div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <motion.h4
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
          className="font-semibold text-sm"
        >
          {toast.title}
        </motion.h4>
        {toast.message && (
          <motion.p
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xs mt-1 opacity-80"
          >
            {toast.message}
          </motion.p>
        )}
      </div>

      {/* Close button */}
      <motion.button
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.25 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => onRemove(toast.id)}
        className="p-1 rounded-full opacity-60 hover:opacity-100 transition-opacity"
      >
        <X className="w-4 h-4" />
      </motion.button>

      {/* Progress bar */}
      <motion.div
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ 
          duration: (toast.duration || 4000) / 1000, 
          ease: "linear" 
        }}
        className="absolute bottom-0 left-0 h-1 bg-current opacity-30 rounded-b-xl"
        style={{ transformOrigin: "left" }}
      />
    </motion.div>
  )
}

function ToastContainer({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([])

  const addToast = React.useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9)
    setToasts(prev => [...prev, { ...toast, id }])
  }, [])

  const removeToast = React.useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }, [])

  const success = React.useCallback((title: string, message?: string) => {
    addToast({ type: 'success', title, message })
  }, [addToast])

  const error = React.useCallback((title: string, message?: string) => {
    addToast({ type: 'error', title, message })
  }, [addToast])

  const warning = React.useCallback((title: string, message?: string) => {
    addToast({ type: 'warning', title, message })
  }, [addToast])

  const info = React.useCallback((title: string, message?: string) => {
    addToast({ type: 'info', title, message })
  }, [addToast])

  const contextValue = React.useMemo(() => ({
    toasts,
    addToast,
    removeToast,
    success,
    error,
    warning,
    info
  }), [toasts, addToast, removeToast, success, error, warning, info])

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      
      {/* Toast container top-center */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 space-y-3 w-full max-w-md px-4 flex flex-col items-center">
        <AnimatePresence mode="popLayout">
          {toasts.map(toast => (
            <ToastItem
              key={toast.id}
              toast={toast}
              onRemove={removeToast}
            />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export { ToastContainer, type Toast }