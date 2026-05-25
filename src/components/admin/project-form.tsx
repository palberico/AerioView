'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { formatPhone } from '@/lib/utils'

const inputClass = 'w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-colors'
const labelClass = 'block text-xs font-medium text-gray-700 mb-1'

export default function ProjectForm({ clientId }: { clientId: string }) {
  const router = useRouter()
  const [name, setName]                     = useState('')
  const [siteAddress, setSiteAddress]       = useState('')
  const [siteCity, setSiteCity]             = useState('')
  const [siteState, setSiteState]           = useState('UT')
  const [siteContact, setSiteContact]       = useState('')
  const [siteContactPhone, setSiteCtxPhone] = useState('')
  const [notes, setNotes]                   = useState('')
  const [loading, setLoading]               = useState(false)
  const [error, setError]                   = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { data, error } = await supabase
      .from('projects')
      .insert({
        client_id:          clientId,
        name,
        site_address:       siteAddress       || null,
        site_city:          siteCity          || null,
        site_state:         siteState         || null,
        site_contact:       siteContact       || null,
        site_contact_phone: siteContactPhone  || null,
        notes:              notes             || null,
      })
      .select('id')
      .single()

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push(`/admin/clients/${clientId}/projects/${data.id}`)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white border rounded-lg p-5">
      <div>
        <label className={labelClass}>Project name *</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="North Campus Expansion"
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Site address <span className="text-gray-400 font-normal">(optional)</span></label>
        <input
          type="text"
          value={siteAddress}
          onChange={(e) => setSiteAddress(e.target.value)}
          placeholder="123 Main St"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>City</label>
          <input
            type="text"
            value={siteCity}
            onChange={(e) => setSiteCity(e.target.value)}
            placeholder="Springfield"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>State</label>
          <input
            type="text"
            value={siteState}
            onChange={(e) => setSiteState(e.target.value.toUpperCase())}
            placeholder="IL"
            maxLength={2}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Site contact name <span className="text-gray-400 font-normal">(optional)</span></label>
        <input
          type="text"
          value={siteContact}
          onChange={(e) => setSiteContact(e.target.value)}
          placeholder="Jane Smith"
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Site contact phone <span className="text-gray-400 font-normal">(optional)</span></label>
        <input
          type="tel"
          value={siteContactPhone}
          onChange={(e) => setSiteCtxPhone(formatPhone(e.target.value))}
          placeholder="(555) 000-0000"
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Notes <span className="text-gray-400 font-normal">(optional)</span></label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Project scope, special instructions…"
          className={`${inputClass} resize-none`}
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={loading}>{loading ? 'Creating…' : 'Create Project'}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
