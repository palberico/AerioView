'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'

interface FlightData {
  id: string
  project_id: string
  name: string
  flight_date: string
  location_name: string | null
  notes: string | null
}

export default function FlightEditForm({ flight }: { flight: FlightData }) {
  const router = useRouter()
  const [name, setName]         = useState(flight.name)
  const [date, setDate]         = useState(flight.flight_date)
  const [location, setLocation] = useState(flight.location_name ?? '')
  const [notes, setNotes]       = useState(flight.notes ?? '')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  const inputClass = 'w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-colors'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase
      .from('flights')
      .update({ name, flight_date: date, location_name: location || null, notes: notes || null })
      .eq('id', flight.id)

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push(`/admin/flights/${flight.id}`)
      router.refresh()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white border rounded-lg p-5">
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Flight name *</label>
        <input type="text" value={name} onChange={e => setName(e.target.value)} required className={inputClass} />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Flight date *</label>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} required className={inputClass} />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Location <span className="text-gray-400 font-normal">(optional)</span></label>
        <input type="text" value={location} onChange={e => setLocation(e.target.value)} placeholder="North parcel, Building 3" className={inputClass} />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Notes <span className="text-gray-400 font-normal">(optional)</span></label>
        <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className={`${inputClass} resize-none`} />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={loading}>{loading ? 'Saving…' : 'Save changes'}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
