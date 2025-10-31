import * as React from 'react'

export function Switch({ checked, onCheckedChange }: { checked?: boolean, onCheckedChange?: (v:boolean)=>void }){
  return (
    <button onClick={()=>onCheckedChange && onCheckedChange(!checked)} aria-pressed={checked}
      className={`w-12 h-7 rounded-full relative transition-colors ${checked ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-700'}`}>
      <span className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white transition-transform ${checked ? 'translate-x-5' : ''}`} />
    </button>
  )
}
