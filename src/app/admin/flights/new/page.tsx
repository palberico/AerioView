import { createClient } from '@/lib/supabase/server'
import FlightForm from '@/components/admin/flight-form'

interface Props { searchParams: Promise<{ project?: string }> }

export default async function NewFlightPage({ searchParams }: Props) {
  const { project: defaultProjectId } = await searchParams
  const supabase = await createClient()

  // Fetch all projects with their client name for the dropdown
  const { data: projects } = await supabase
    .from('projects')
    .select('id, name, clients(name)')
    .order('name')

  const shaped = (projects ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    client_name: (p.clients as { name: string } | null)?.name ?? '',
  }))

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">New Flight</h1>
      <FlightForm projects={shaped} defaultProjectId={defaultProjectId} />
    </div>
  )
}
