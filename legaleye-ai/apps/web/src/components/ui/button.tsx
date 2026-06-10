import { ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'default', ...props }, ref) => {
    const base =
      'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500'
    const variants =
      variant === 'outline'
        ? 'border border-slate-300 bg-white text-slate-700 hover:border-slate-400'
        : 'bg-blue-600 text-white hover:bg-blue-700'

    return <button ref={ref} className={`${base} ${variants} ${className}`} {...props} />
  },
)

Button.displayName = 'Button'
