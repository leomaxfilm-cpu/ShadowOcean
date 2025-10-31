import * as React from 'react'
import clsx from '@/lib/clsx'

export function Badge({ children, variant='default', className }: { children?: React.ReactNode, variant?: 'default'|'secondary'|'outline', className?: string }){
  const styles: Record<string,string> = {
    default: 'bg-blue-600 text-white',
    secondary: 'bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100',
    outline: 'border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200'
  }
  return <span className={clsx('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs', styles[variant], className)}>{children}</span>
}
