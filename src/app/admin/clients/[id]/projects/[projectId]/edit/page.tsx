import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import ProjectEditForm from '@/components/admin/project-edit-form'

interface Props { params: Promise<{ id: string; projectId: string }> }

export default async function EditProjectPage({ params }: Props) {
  const { id: clientId, projectId } = await params
  const supabase = await createClient()

  const { data: project } = await supabase
    .from('projects')
    .select('*, clients(name)')
    .eq('id', projectId)
    .eq('client_id', clientId)
    .single()

  if (!project) notFound()

  return (
    <div className="p-6 max-w-lg mx-auto">
      <div className="mb-4 text-sm text-muted-foreground">
        <Link href={`/admin/clients/${clientId}`} className="hover:underline">
          {project.clients?.name}
        </Link>
        {' / '}
        <Link href={`/admin/clients/${clientId}/projects/${projectId}`} className="hover:underline">
          {project.name}
        </Link>
        {' / Edit'}
      </div>
      <h1 className="text-2xl font-bold mb-6">Edit Project</h1>
      <ProjectEditForm project={project} />
    </div>
  )
}
