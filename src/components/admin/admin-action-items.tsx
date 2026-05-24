'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Trash2, Plus } from 'lucide-react'

interface Annotation { id: string; label: string }
interface MapData { id: string; title: string; annotations: Annotation[] }

interface ActionItem {
  id: string
  title: string
  description: string | null
  priority: string
  status: string
  annotation_id: string | null
  annotations: { label: string } | null
}

const priorityVariant: Record<string, 'destructive' | 'default' | 'secondary'> = {
  high: 'destructive',
  medium: 'default',
  low: 'secondary',
}

const statusOptions = ['open', 'in_progress', 'resolved']
const priorityOptions = ['high', 'medium', 'low']

export default function AdminActionItems({
  flightId,
  initialItems,
  maps,
}: {
  flightId: string
  initialItems: ActionItem[]
  maps: MapData[]
}) {
  const [items, setItems] = useState<ActionItem[]>(initialItems)
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('medium')
  const [annotationId, setAnnotationId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // All annotations across all maps for linking
  const allAnnotations = maps.flatMap((m) =>
    m.annotations.map((a) => ({ ...a, mapTitle: m.title }))
  )

  async function addItem(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/admin/action-items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        flight_id: flightId,
        title: title.trim(),
        description: description.trim() || null,
        priority,
        status: 'open',
        annotation_id: annotationId || null,
      }),
    })
    const data = await res.json()

    if (!res.ok) {
      setError(data.error ?? 'Failed to save')
    } else {
      setItems((prev) => [data as ActionItem, ...prev])
      setTitle('')
      setDescription('')
      setPriority('medium')
      setAnnotationId('')
      setShowForm(false)
    }
    setLoading(false)
  }

  async function updateStatus(id: string, status: string) {
    await fetch('/api/admin/action-items', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)))
  }

  async function deleteItem(id: string) {
    await fetch('/api/admin/action-items', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          {items.filter((i) => i.status === 'open').length} open ·{' '}
          {items.filter((i) => i.status === 'resolved').length} resolved
        </p>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-1" /> Add Action Item
        </Button>
      </div>

      {showForm && (
        <form onSubmit={addItem} className="border rounded-lg p-4 bg-white space-y-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Action item title"
            required
            className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Details (optional)"
            rows={2}
            className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          />
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium mb-1 text-muted-foreground">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {priorityOptions.map((p) => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
            </div>
            {allAnnotations.length > 0 && (
              <div className="flex-1">
                <label className="block text-xs font-medium mb-1 text-muted-foreground">Linked Pin</label>
                <select
                  value={annotationId}
                  onChange={(e) => setAnnotationId(e.target.value)}
                  className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">None</option>
                  {allAnnotations.map((a) => (
                    <option key={a.id} value={a.id}>{a.label} ({a.mapTitle})</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          {error && <p className="text-destructive text-xs">{error}</p>}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={loading}>
              {loading ? 'Saving…' : 'Save'}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {items.length === 0 && (
        <div className="text-center py-10 border rounded-lg text-muted-foreground text-sm">
          No action items yet.
        </div>
      )}

      {items.length > 0 && (
        <div className="border rounded-lg bg-white divide-y overflow-hidden">
          {items.map((item) => (
            <div key={item.id} className="px-4 py-3 flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className={`text-sm font-medium ${item.status === 'resolved' ? 'line-through text-muted-foreground' : ''}`}>
                    {item.title}
                  </p>
                  <Badge variant={priorityVariant[item.priority] ?? 'secondary'}>
                    {item.priority}
                  </Badge>
                </div>
                {item.description && (
                  <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                )}
                {item.annotations?.label && (
                  <p className="text-xs text-muted-foreground mt-0.5">📍 {item.annotations.label}</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={item.status}
                  onChange={(e) => updateStatus(item.id, e.target.value)}
                  className="text-xs border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {statusOptions.map((s) => (
                    <option key={s} value={s}>
                      {s === 'in_progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => deleteItem(item.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
