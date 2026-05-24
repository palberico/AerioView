import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const priorityVariant: Record<string, 'destructive' | 'default' | 'secondary'> = {
  high: 'destructive',
  medium: 'default',
  low: 'secondary',
}

const statusLabel: Record<string, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
}

export default async function ActionItemsPage() {
  const supabase = await createClient()

  const { data: items } = await supabase
    .from('action_items')
    .select('*, flights(id, name, flight_date), annotations(label)')
    .order('created_at', { ascending: false })

  const openItems = items?.filter((i) => i.status !== 'resolved') ?? []
  const resolvedItems = items?.filter((i) => i.status === 'resolved') ?? []

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">All Action Items</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {openItems.length} open · {resolvedItems.length} resolved
        </p>
      </div>

      {!items || items.length === 0 ? (
        <div className="text-center text-muted-foreground py-12 border rounded-lg">
          No action items flagged yet.
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Flight</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id} className={item.status === 'resolved' ? 'opacity-60' : ''}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{item.title}</p>
                      {item.description && (
                        <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {item.flights && (
                      <Link
                        href={`/dashboard/flights/${item.flights.id}`}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        {item.flights.name}
                      </Link>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {item.annotations?.label ?? '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={priorityVariant[item.priority] ?? 'secondary'}>
                      {item.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span
                      className={
                        item.status === 'resolved'
                          ? 'text-green-600 text-sm'
                          : item.status === 'in_progress'
                          ? 'text-amber-600 text-sm'
                          : 'text-red-600 text-sm'
                      }
                    >
                      {statusLabel[item.status] ?? item.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(item.created_at).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
