'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'

export default function FlightDeleteButton({
  flightId,
  projectId,
  clientId,
  flightName,
}: {
  flightId: string
  projectId: string
  clientId: string
  flightName: string
}) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState('')

  async function handleDelete() {
    setLoading(true)
    setError('')

    const res = await fetch('/api/admin/flights', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: flightId }),
    })

    const data = await res.json()
    if (!res.ok) {
      setError(data.error ?? 'Failed to delete flight.')
      setLoading(false)
    } else {
      router.push(`/admin/clients/${clientId}/projects/${projectId}`)
      router.refresh()
    }
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">Delete <strong>{flightName}</strong>?</span>
        <button
          onClick={handleDelete}
          disabled={loading}
          className="text-sm font-medium text-white bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-md transition-colors disabled:opacity-60"
        >
          {loading ? 'Deleting…' : 'Yes, delete'}
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="text-sm text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-md border transition-colors"
        >
          Cancel
        </button>
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    )
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600 border px-3 py-1.5 rounded-md transition-colors"
    >
      <Trash2 className="w-3.5 h-3.5" />
      Delete
    </button>
  )
}
