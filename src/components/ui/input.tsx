import * as React from 'react'
import clsx from '@/lib/clsx'

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...props }, ref){
  return <input ref={ref} className={clsx('h-10 px-3 rounded-xl border bg-transparent outline-none focus:ring-2 focus:ring-blue-500 border-gray-300 dark:border-gray-700', className)} {...props} />
})
