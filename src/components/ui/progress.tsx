import * as React from 'react'
export const Progress = ({ value=0 }: { value?: number }) => (
  <div className='w-full h-3 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden'>
    <div className='h-full bg-blue-600 transition-all' style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
  </div>
)
