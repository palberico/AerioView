import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Plus, Calendar, ChevronRight, Pencil, MapPin, Phone } from 'lucide-react'
import ProjectDeleteButton from '@/components/admin/project-delete-button'

interface Props { params: Promise<{ id: string; projectId: string }> }

export default async function AdminProjectDetailPage({ params }: Props) {
  const { id: clientId, projectId } = await params
  const supabase = await createClient()

  const { data: project } = await supabase
    .from('projects')
    .select('*, clients(id, name)')
    .eq('id', projectId)
    .eq('client_id', clientId)
    .single()

  if (!project) notFound()

  const { data: flights } = await supabase
    .from('flights')
    .select('*, action_items(count)')
    .eq('project_id', projectId)
    .order('flight_date', { ascending: false })

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground">
        <Link href={`/admin/clients/${clientId}`} className="hover:underline">
          {project.clients?.name}
        </Link>
        {' / Projects'}
      </div>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          <div className="flex flex-col gap-0.5 mt-1">
            {(project.site_address || project.site_city) && (
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {[project.site_address, project.site_city, project.site_state].filter(Boolean).join(', ')}
              </p>
            )}
            {project.site_contact && (
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" />
                {project.site_contact}
                {project.site_contact_phone && (
                  <span className="text-muted-foreground"> · {project.site_contact_phone}</span>
                )}
              </p>
            )}
            {!project.site_contact && project.site_contact_phone && (
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" />
                {project.site_contact_phone}
              </p>
            )}
          </div>
          {project.notes && (
            <p className="text-sm text-muted-foreground mt-2 max-w-xl">{project.notes}</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/admin/clients/${clientId}/projects/${projectId}/edit`}
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 border px-3 py-1.5 rounded-md transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </Link>
          <ProjectDeleteButton
            projectId={projectId}
            clientId={clientId}
            projectName={project.name}
          />
          <Link
            href={`/admin/flights/new?project=${projectId}`}
            className="inline-flex items-center gap-1 rounded-md text-sm font-medium h-8 px-3 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" /> New Flight
          </Link>
        </div>
      </div>

      {/* Flights */}
      <section>
        <h2 className="text-base font-semibold mb-3">Flights</h2>
        {!flights || flights.length === 0 ? (
          <div className="text-sm text-muted-foreground py-8 border rounded-lg text-center">
            No flights yet.{' '}
            <Link href={`/admin/flights/new?project=${projectId}`} className="text-blue-600 hover:underline">
              Add first flight
            </Link>
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden bg-white divide-y">
            {flights.map((flight) => {
              const openCount = flight.action_items?.[0]?.count ?? 0
              return (
                <Link
                  key={flight.id}
                  href={`/admin/flights/${flight.id}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors"
                >
                  <div>
                    <p className="font-medium text-sm">{flight.name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3" />
                      {new Date(flight.flight_date).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'short', day: 'numeric',
                      })}
                      {flight.location_name && ` · ${flight.location_name}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {openCount > 0 && (
                      <Badge variant="destructive">{openCount} open</Badge>
                    )}
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
