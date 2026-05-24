import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Calendar, MapPin, Image as ImageIcon } from 'lucide-react'

export default async function TimelinePage() {
  const supabase = await createClient()

  const { data: flights } = await supabase
    .from('flights')
    .select('*, maps(count), action_items(count)')
    .order('flight_date', { ascending: false })

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Flight Timeline</h1>
        <p className="text-muted-foreground text-sm mt-1">Chronological history of all drone flights</p>
      </div>

      {!flights || flights.length === 0 ? (
        <div className="text-center text-muted-foreground py-12 border rounded-lg">
          No flights recorded yet.
        </div>
      ) : (
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />

          <div className="space-y-6">
            {flights.map((flight, i) => {
              const mapCount = flight.maps?.[0]?.count ?? 0
              const actionCount = flight.action_items?.[0]?.count ?? 0

              return (
                <div key={flight.id} className="flex gap-4">
                  {/* Timeline dot */}
                  <div className="relative z-10 shrink-0 w-8 h-8 rounded-full bg-white border-2 border-primary flex items-center justify-center text-xs font-bold text-primary">
                    {flights.length - i}
                  </div>

                  <Link
                    href={`/dashboard/flights/${flight.id}`}
                    className="flex-1 border rounded-lg p-4 bg-white hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <h3 className="font-semibold text-sm">{flight.name}</h3>
                      {actionCount > 0 && (
                        <Badge variant="destructive" className="text-xs">{actionCount} actions</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(flight.flight_date).toLocaleDateString('en-US', {
                          year: 'numeric', month: 'short', day: 'numeric'
                        })}
                      </span>
                      {flight.location_name && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {flight.location_name}
                        </span>
                      )}
                      {mapCount > 0 && (
                        <span className="flex items-center gap-1">
                          <ImageIcon className="w-3 h-3" />
                          {mapCount} {mapCount === 1 ? 'map' : 'maps'}
                        </span>
                      )}
                    </div>
                    {flight.notes && (
                      <p className="text-xs text-slate-600 mt-2 line-clamp-2">{flight.notes}</p>
                    )}
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
