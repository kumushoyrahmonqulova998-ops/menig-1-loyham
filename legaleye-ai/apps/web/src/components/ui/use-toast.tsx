'use client'

import { createContext, ReactNode, useCallback, useContext, useState } from 'react'

interface ToastMessage {
  id: string
  title: string
  description?: string
  variant?: 'default' | 'destructive'
}

interface ToastContextValue {
  toast: (message: ToastMessage) => void
  removeToast: (id: string) => void
  messages: ToastMessage[]
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ToastMessage[]>([])

  const toast = useCallback((message: ToastMessage) => {
    setMessages((current) => [...current, { ...message, id: `${Date.now()}-${Math.random()}` }])
  }, [])

  const removeToast = useCallback((id: string) => {
    setMessages((current) => current.filter((toast) => toast.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toast, removeToast, messages }}>
      {children}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}
