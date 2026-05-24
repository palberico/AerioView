import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import ProjectForm from '@/components/admin/project-form'

interface Props { params: Promise<{ id: string }> }

export default async function NewProjectPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: client } = await supabase
    .from('clients')
    .select('id, name')
    .eq('id', id)
    .single()

  if (!client) notFound()

  return (
    <div className="p-6 max-w-lg mx-auto">
      <div className="mb-4 text-sm text-muted-foreground">
        <Link href={`/admin/clients/${id}`} className="hover:underline">{client.name}</Link>
        {' / New Project'}
      </div>
      <h1 className="text-2xl font-bold mb-6">New Project</h1>
      <ProjectForm clientId={id} />
    </div>
  )
}
