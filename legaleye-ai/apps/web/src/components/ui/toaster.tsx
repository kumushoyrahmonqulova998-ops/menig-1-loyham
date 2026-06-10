'use client'

import { useToast } from './use-toast'

export function Toaster() {
  const { messages, removeToast } = useToast()

  return (
    <div className="fixed bottom-6 right-6 z-50 space-y-3">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`max-w-sm rounded-2xl border p-4 shadow-xl transition-all ${
            message.variant === 'destructive'
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-slate-200 bg-white text-slate-900'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold">{message.title}</p>
              {message.description ? <p className="text-sm text-slate-600">{message.description}</p> : null}
            </div>
            <button
              className="text-slate-400 hover:text-slate-700"
              onClick={() => removeToast(message.id)}
            >
              Close
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
