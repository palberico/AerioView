import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Plus, ChevronRight, MapPin, Pencil } from 'lucide-react'
import ClientUserManager from '@/components/admin/client-user-manager'
import ClientDeleteButton from '@/components/admin/client-delete-button'

interface Props { params: Promise<{ id: string }> }

export default async function AdminClientDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: client } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .single()

  if (!client) notFound()

  const { data: projects } = await supabase
    .from('projects')
    .select('*')
    .eq('client_id', id)
    .order('created_at', { ascending: false })

  const { data: clientUsers } = await supabase
    .from('client_users')
    .select('*, user:user_id(email:raw_user_meta_data->email)')
    .eq('client_id', id)

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{client.name}</h1>
          {(client.address || client.phone) && (
            <p className="text-sm text-muted-foreground mt-1">
              {[client.phone, client.address].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/admin/clients/${id}/edit`}
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 border px-3 py-1.5 rounded-md transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </Link>
          <ClientDeleteButton clientId={id} clientName={client.name} />
          <Link
            href={`/admin/clients/${id}/projects/new`}
            className="inline-flex items-center gap-1 rounded-md text-sm font-medium h-8 px-3 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" /> New Project
          </Link>
        </div>
      </div>

      {/* Projects */}
      <section>
        <h2 className="text-base font-semibold mb-3">Projects</h2>
        {!projects || projects.length === 0 ? (
          <div className="text-sm text-muted-foreground py-8 border rounded-lg text-center">
            No projects yet.{' '}
            <Link href={`/admin/clients/${id}/projects/new`} className="text-blue-600 hover:underline">
              Add first project
            </Link>
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden bg-white divide-y">
            {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/admin/clients/${id}/projects/${project.id}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors"
                >
                  <div>
                    <p className="font-medium text-sm">{project.name}</p>
                    {project.site_address && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        {project.site_address}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </Link>
            ))}
          </div>
        )}
      </section>

      {/* Users */}
      <section>
        <h2 className="text-base font-semibold mb-3">Portal Users</h2>
        <ClientUserManager clientId={id} initialUsers={clientUsers ?? []} />
      </section>
    </div>
  )
}
