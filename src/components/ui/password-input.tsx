'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  inputClassName?: string
}

export default function PasswordInput({ className, inputClassName, ...props }: PasswordInputProps) {
  const [show, setShow] = useState(false)

  return (
    <div className={cn('relative', className)}>
      <input
        {...props}
        type={show ? 'text' : 'password'}
        className={cn(
          'w-full border border-gray-200 rounded-md px-3 py-2 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30 focus:border-navy transition-colors',
          inputClassName
        )}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        tabIndex={-1}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  )
}
