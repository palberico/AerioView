import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import FlightEditForm from '@/components/admin/flight-edit-form'

interface Props { params: { id: string } }

export default async function EditFlightPage({ params }: Props) {
  const supabase = await createClient()
  const { data: flight } = await supabase.from('flights').select('*').eq('id', params.id).single()
  if (!flight) notFound()

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Flight</h1>
      <FlightEditForm flight={flight} />
    </div>
  )
}
