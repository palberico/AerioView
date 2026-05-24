import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, MapPin, Pencil } from 'lucide-react'
import MapUploader from '@/components/admin/map-uploader'
import AdminActionItems from '@/components/admin/admin-action-items'
import FlightDeleteButton from '@/components/admin/flight-delete-button'

interface Props { params: Promise<{ id: string }> }

export default async function AdminFlightPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: flight } = await supabase
    .from('flights')
    .select('*, projects(id, name, client_id, clients(id, name))')
    .eq('id', id)
    .single()

  if (!flight) notFound()

  const project = flight.projects as { id: string; name: string; client_id: string; clients: { id: string; name: string } | null } | null

  const { data: maps } = await supabase
    .from('maps')
    .select('*, annotations(*)')
    .eq('flight_id', id)
    .order('created_at')

  const { data: actionItems } = await supabase
    .from('action_items')
    .select('*, annotations(label)')
    .eq('flight_id', id)
    .order('created_at', { ascending: false })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Breadcrumb: Client / Project / Flight */}
      <div className="mb-2 text-sm text-muted-foreground flex items-center gap-1">
        {project?.clients && (
          <>
            <Link href={`/admin/clients/${project.clients.id}`} className="hover:underline">
              {project.clients.name}
            </Link>
            {' / '}
          </>
        )}
        {project && (
          <>
            <Link href={`/admin/clients/${project.client_id}/projects/${project.id}`} className="hover:underline">
              {project.name}
            </Link>
            {' / '}
          </>
        )}
        <span>Flights</span>
      </div>

      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">{flight.name}</h1>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(flight.flight_date).toLocaleDateString('en-US', {
                year: 'numeric', month: 'long', day: 'numeric',
              })}
            </span>
            {flight.location_name && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {flight.location_name}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/admin/flights/${id}/edit`}
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 border px-3 py-1.5 rounded-md transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </Link>
          <FlightDeleteButton
            flightId={id}
            projectId={project?.id ?? ''}
            clientId={project?.client_id ?? ''}
            flightName={flight.name}
          />
        </div>
      </div>

      <Tabs defaultValue="maps">
        <TabsList>
          <TabsTrigger value="maps">Maps ({maps?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="actions">
            Action Items ({actionItems?.length ?? 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="maps" className="mt-4">
          <MapUploader
            flightId={id}
            initialMaps={maps ?? []}
            supabaseUrl={supabaseUrl}
          />
        </TabsContent>

        <TabsContent value="actions" className="mt-4">
          <AdminActionItems
            flightId={id}
            initialItems={actionItems ?? []}
            maps={maps ?? []}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
