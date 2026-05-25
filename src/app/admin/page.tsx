import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Plane, Flag, Plus, Inbox } from 'lucide-react'

export default async function AdminPage() {
  const supabase = await createClient()
  const service = createServiceClient()

  const [{ count: clientCount }, { count: flightCount }, { count: openCount }, { count: inquiryCount }] = await Promise.all([
    supabase.from('clients').select('*', { count: 'exact', head: true }),
    supabase.from('flights').select('*', { count: 'exact', head: true }),
    supabase.from('action_items').select('*', { count: 'exact', head: true }).eq('status', 'open'),
    service.from('inquiries').select('*', { count: 'exact', head: true }),
  ])

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Admin Overview</h1>
        <div className="flex gap-2">
          <Link href="/admin/clients/new" className="inline-flex items-center gap-1 rounded-md text-sm font-medium h-7 px-2.5 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <Plus className="w-4 h-4" /> New Client
          </Link>
          <Link href="/admin/flights/new" className="inline-flex items-center gap-1 rounded-md text-sm font-medium h-7 px-2.5 border border-border bg-background hover:bg-muted transition-colors">
            <Plus className="w-4 h-4" /> New Flight
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="w-4 h-4" /> Clients
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{clientCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Plane className="w-4 h-4" /> Flights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{flightCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Flag className="w-4 h-4" /> Open Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{openCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Inbox className="w-4 h-4" /> Inquiries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{inquiryCount ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4">
        <Link href="/admin/clients" className="text-sm text-blue-600 hover:underline">
          Manage clients →
        </Link>
        <Link href="/admin/inquiries" className="text-sm text-blue-600 hover:underline">
          View inquiries →
        </Link>
      </div>
    </div>
  )
}
