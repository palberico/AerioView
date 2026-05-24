import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Plus, ChevronRight } from 'lucide-react'

export default async function AdminClientsPage() {
  const supabase = await createClient()

  const { data: clients } = await supabase
    .from('clients')
    .select('*, projects(count), client_users(count)')
    .order('created_at', { ascending: false })

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Clients</h1>
          <Link href="/admin/clients/new" className="inline-flex items-center gap-1 rounded-md text-sm font-medium h-7 px-2.5 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <Plus className="w-4 h-4" /> New Client
          </Link>
      </div>

      {!clients || clients.length === 0 ? (
        <div className="text-center py-12 border rounded-lg text-muted-foreground">
          No clients yet.{' '}
          <Link href="/admin/clients/new" className="text-blue-600 hover:underline">
            Create your first client
          </Link>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden bg-white divide-y">
          {clients.map((client) => (
            <Link
              key={client.id}
              href={`/admin/clients/${client.id}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors"
            >
              <div>
                <p className="font-medium text-sm">{client.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">/{client.slug}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="secondary">{client.projects?.[0]?.count ?? 0} projects</Badge>
                <Badge variant="secondary">{client.client_users?.[0]?.count ?? 0} users</Badge>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
