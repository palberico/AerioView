import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MapPin, Calendar } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Admins always land on the admin panel
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    const { data: adminRow } = await supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', user.id)
      .single()
    if (adminRow) redirect('/admin')
  }

  const { data: flights } = await supabase
    .from('flights')
    .select('*, action_items(count)')
    .order('flight_date', { ascending: false })

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Flights</h1>
        <p className="text-muted-foreground text-sm mt-1">Your drone flight history and aerial maps</p>
      </div>

      {!flights || flights.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No flights yet. Your contractor will upload maps after each flight.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {flights.map((flight) => {
            const openItems = flight.action_items?.[0]?.count ?? 0
            return (
              <Link key={flight.id} href={`/dashboard/flights/${flight.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base">{flight.name}</CardTitle>
                      {openItems > 0 && (
                        <Badge variant="destructive" className="shrink-0">
                          {openItems} open
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(flight.flight_date).toLocaleDateString('en-US', {
                          year: 'numeric', month: 'long', day: 'numeric'
                        })}
                      </span>
                      {flight.location_name && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {flight.location_name}
                        </span>
                      )}
                    </div>
                    {flight.notes && (
                      <p className="text-sm mt-2 text-slate-700 line-clamp-2">{flight.notes}</p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
