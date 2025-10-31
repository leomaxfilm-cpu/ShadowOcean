import * as React from 'react'
import clsx from '@/lib/clsx'

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default'|'secondary'|'outline'|'destructive', size?: 'sm'|'md'|'lg' }
export const Button = React.forwardRef<HTMLButtonElement, Props>(function Button({ className, variant='default', size='md', ...props }, ref){
  const base = 'inline-flex items-center justify-center rounded-2xl border text-sm font-medium transition-colors focus-visible:outline-none disabled:opacity-50 disabled:pointer-events-none'
  const variants: Record<string,string> = {
    default: 'bg-blue-600 text-white hover:bg-blue-700 border-transparent',
    secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200 border-transparent dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700',
    outline: 'bg-transparent text-gray-900 border-gray-300 hover:bg-gray-100 dark:text-gray-100 dark:border-gray-700 dark:hover:bg-gray-800',
    destructive: 'bg-red-600 text-white hover:bg-red-700 border-transparent',
  }
  const sizes: Record<string,string> = { sm: 'h-9 px-3', md: 'h-10 px-4', lg: 'h-12 px-5' }
  return <button ref={ref} className={clsx(base, variants[variant], sizes[size], className)} {...props} />
})
