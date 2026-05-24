'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { MapPin, Clock, Flag, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { User } from '@supabase/supabase-js'

const navItems = [
  { href: '/dashboard', label: 'Flights', icon: MapPin },
  { href: '/dashboard/timeline', label: 'Timeline', icon: Clock },
  { href: '/dashboard/action-items', label: 'Actions', icon: Flag },
]

// Active nav: bg-blue-50 text-navy font-medium (per design system)
// Inactive: text-gray-500 hover:bg-gray-50 hover:text-gray-900

export default function Sidebar({ user }: { user: User }) {
  const pathname = usePathname()
  const router = useRouter()

  async function signOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-56 shrink-0 flex-col border-r bg-white">
        <div className="px-4 py-5 border-b">
          <span className="font-medium text-lg tracking-tight text-navy">AerioView</span>
        </div>

        <nav className="flex-1 px-2 py-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                pathname === href
                  ? 'bg-blue-50 text-navy'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="px-2 py-4 border-t">
          <div className="px-3 py-1 text-xs text-gray-400 truncate mb-2">
            {user.email}
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-900 w-full transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 h-14 bg-white border-b">
        <span className="font-bold text-base tracking-tight">AerioView</span>
        <button
          onClick={signOut}
          className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex border-t bg-white">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex-1 flex flex-col items-center justify-center gap-1 py-3 text-xs font-medium transition-colors',
              pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
                ? 'text-slate-900'
                : 'text-slate-400 hover:text-slate-600'
            )}
          >
            <Icon className={cn('w-5 h-5', pathname === href || (href !== '/dashboard' && pathname.startsWith(href)) ? 'stroke-[2.5]' : '')} />
            {label}
          </Link>
        ))}
      </nav>
    </>
  )
}
