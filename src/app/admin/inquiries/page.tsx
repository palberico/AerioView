import { createServiceClient } from '@/lib/supabase/service'
import AutoRefresh from '@/components/auto-refresh'
import InquiriesTabView from './inquiries-tab-view'

export const dynamic = 'force-dynamic'

export default async function InquiriesPage() {
  const supabase = createServiceClient()

  const [{ data: inquiries, error }] = await Promise.all([
    supabase.from('inquiries').select('*').order('created_at', { ascending: false }),
    supabase.from('inquiries').update({ read_at: new Date().toISOString() }).is('read_at', null),
  ])

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <AutoRefresh intervalMs={30000} />
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Inquiries</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Contact form submissions from the marketing site
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 mb-4">
          Database error: {error.message}
        </div>
      )}

      <InquiriesTabView inquiries={inquiries ?? []} />
    </div>
  )
}
