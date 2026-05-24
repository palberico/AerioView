import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface ActionItem {
  id: string
  title: string
  description: string | null
  priority: string
  status: string
  created_at: string
  annotations: { label: string } | null
}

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

export default function ActionItemsTable({ items }: { items: ActionItem[] }) {
  if (items.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-12 border rounded-lg">
        No action items for this flight.
      </div>
    )
  }

  return (
    <div className="border rounded-lg overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                <div>
                  <p className="font-medium text-sm">{item.title}</p>
                  {item.description && (
                    <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                  )}
                </div>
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
  )
}
