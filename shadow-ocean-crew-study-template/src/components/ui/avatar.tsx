import * as React from 'react'
import clsx from '@/lib/clsx'

export const Avatar = ({ className, children }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={clsx('rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden', className)}>{children}</div>
)
export const AvatarFallback = ({ children }: { children?: React.ReactNode }) => (
  <div className='w-full h-full flex items-center justify-center text-xs text-gray-600 dark:text-gray-300'>{children}</div>
)
