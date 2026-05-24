import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div className="flex h-screen bg-surface">
      <Sidebar user={user} />
      <main className="flex-1 overflow-auto pt-14 pb-16 md:pt-0 md:pb-0 bg-topo">{children}</main>
    </div>
  )
}
