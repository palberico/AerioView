import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ClientEditForm from '@/components/admin/client-edit-form'

interface Props { params: { id: string } }

export default async function EditClientPage({ params }: Props) {
  const supabase = await createClient()
  const { data: client } = await supabase.from('clients').select('*').eq('id', params.id).single()
  if (!client) notFound()

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Client</h1>
      <ClientEditForm client={client} />
    </div>
  )
}
