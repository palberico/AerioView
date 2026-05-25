'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Users, LayoutDashboard, UserPlus, Settings, LogOut, Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'

const navItems = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/clients', label: 'Clients', icon: Users, exact: false },
  { href: '/admin/inquiries', label: 'Inquiries', icon: Inbox, exact: false },
]

function Avatar({ email }: { email: string }) {
  const initial = email.charAt(0).toUpperCase()
  return (
    <span className="flex items-center justify-center w-7 h-7 rounded-full bg-navy text-white text-xs font-semibold shrink-0">
      {initial}
    </span>
  )
}

export default function AdminNav({ userEmail, unreadInquiries = 0 }: { userEmail: string; unreadInquiries?: number }) {
  const pathname = usePathname()
  const router = useRouter()
  const isSettings = pathname === '/admin/settings'

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="w-56 shrink-0 flex flex-col border-r bg-white">
      <div className="px-4 py-5 border-b">
        <span className="font-medium text-lg tracking-tight text-navy">AerioView</span>
        <span className="ml-2 text-xs bg-slate-100 text-slate-500 rounded px-1.5 py-0.5">Admin</span>
      </div>

      <nav className="flex-1 px-2 py-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href)
          const showBadge = href === '/admin/inquiries' && unreadInquiries > 0
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                active
                  ? 'bg-blue-50 text-navy'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <Icon className="w-4 h-4" />
              <span className="flex-1">{label}</span>
              {showBadge && (
                <span className="ml-auto inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-500 text-white text-xs font-semibold">
                  {unreadInquiries > 9 ? '9+' : unreadInquiries}
                </span>
              )}
            </Link>
          )
        })}

        <div className="pt-3">
          <Link
            href="/admin/clients/new"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium bg-navy text-white hover:bg-navy/90 transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            Add Client
          </Link>
        </div>
      </nav>

      {/* User / Settings */}
      <div className="border-t px-2 py-3">
        <div className="flex items-center gap-1">
          <Link
            href="/admin/settings"
            className={cn(
              'flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors flex-1 min-w-0',
              isSettings
                ? 'bg-blue-50 text-navy'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
            )}
          >
            <Avatar email={userEmail} />
            <span className="truncate text-xs">{userEmail}</span>
            <Settings className="w-3.5 h-3.5 shrink-0" />
          </Link>
          <button
            onClick={handleSignOut}
            title="Sign out"
            className="p-2 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
