import { requireAdmin } from '@/lib/supabase/admin'
import { createServiceClient } from '@/lib/supabase/service'
import AdminNav from '@/components/admin-nav'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin()
  const service = createServiceClient()
  const { count: unreadCount } = await service
    .from('inquiries')
    .select('*', { count: 'exact', head: true })
    .is('read_at', null)

  return (
    <div className="flex h-screen bg-slate-50">
      <AdminNav userEmail={user.email ?? ''} unreadInquiries={unreadCount ?? 0} />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
