import * as React from 'react'
import clsx from '@/lib/clsx'

const TabsContext = React.createContext<{value:string, set:(v:string)=>void} | null>(null)

export function Tabs({ defaultValue, children, className }: { defaultValue: string, children: React.ReactNode, className?: string }){
  const [value, setValue] = React.useState(defaultValue)
  return <TabsContext.Provider value={{ value, set: setValue }}><div className={className}>{children}</div></TabsContext.Provider>
}

export const TabsList = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={clsx('rounded-2xl bg-gray-100 dark:bg-gray-800 p-1', className)} {...props} />
)

export function TabsTrigger({ value, children, className }: { value: string, children: React.ReactNode, className?: string }){
  const ctx = React.useContext(TabsContext)!
  const active = ctx.value === value
  return (
    <button onClick={() => ctx.set(value)} className={clsx('px-4 h-10 rounded-xl text-sm font-medium', active ? 'bg-white dark:bg-gray-900 shadow' : 'opacity-70', className)}>
      {children}
    </button>
  )
}

export function TabsContent({ value, children, className }: { value: string, children: React.ReactNode, className?: string }){
  const ctx = React.useContext(TabsContext)!
  if (ctx.value !== value) return null
  return <div className={className}>{children}</div>
}
