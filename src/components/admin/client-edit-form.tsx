'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'

const inputClass = 'w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-colors'
const labelClass = 'block text-xs font-medium text-gray-700 mb-1'

interface ClientData {
  id: string
  name: string
  phone: string | null
  address: string | null
  city: string | null
  state: string | null
}

export default function ClientEditForm({ client }: { client: ClientData }) {
  const router = useRouter()
  const [name, setName]       = useState(client.name)
  const [phone, setPhone]     = useState(client.phone ?? '')
  const [address, setAddress] = useState(client.address ?? '')
  const [city, setCity]       = useState(client.city ?? '')
  const [state, setState]     = useState(client.state ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase
      .from('clients')
      .update({
        name,
        phone:   phone   || null,
        address: address || null,
        city:    city    || null,
        state:   state   || null,
      })
      .eq('id', client.id)

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push(`/admin/clients/${client.id}`)
      router.refresh()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white border rounded-lg p-5">
      <div>
        <label className={labelClass}>Company name *</label>
        <input type="text" value={name} onChange={e => setName(e.target.value)} required className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Phone</label>
        <input
          type="tel"
          value={phone}
          onChange={e => setPhone(formatPhone(e.target.value))}
          placeholder="(555) 555-5555"
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>Street address</label>
        <input type="text" value={address} onChange={e => setAddress(e.target.value)} placeholder="123 Main St" className={inputClass} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>City</label>
          <input type="text" value={city} onChange={e => setCity(e.target.value)} placeholder="Springfield" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>State</label>
          <input type="text" value={state} onChange={e => setState(e.target.value.toUpperCase())} placeholder="IL" maxLength={2} className={inputClass} />
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={loading}>{loading ? 'Saving…' : 'Save changes'}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
