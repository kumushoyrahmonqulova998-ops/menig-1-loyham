import { ReactNode } from 'react'

interface CardProps {
  className?: string
  children: ReactNode
}

export function Card({ className = '', children }: CardProps) {
  return (
    <div className={`rounded-3xl border border-slate-200 bg-white shadow-sm ${className}`}>
      {children}
    </div>
  )
}

export function CardHeader({ children }: { children: ReactNode }) {
  return <div className="space-y-3 p-6">{children}</div>
}

export function CardTitle({ children }: { children: ReactNode }) {
  return <h3 className="text-xl font-semibold text-slate-900">{children}</h3>
}

export function CardDescription({ children }: { children: ReactNode }) {
  return <p className="text-sm text-slate-500">{children}</p>
}

export function CardContent({ children }: { children: ReactNode }) {
  return <div className="p-6 pt-0">{children}</div>
}
