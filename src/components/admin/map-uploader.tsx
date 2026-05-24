'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Trash2, Upload } from 'lucide-react'
import AnnotationEditor from './annotation-editor'

interface Annotation {
  id: string
  label: string
  description: string | null
  x_pct: number
  y_pct: number
  color: string
}

interface MapData {
  id: string
  title: string
  storage_path: string
  annotations: Annotation[]
}

export default function MapUploader({
  flightId,
  initialMaps,
  supabaseUrl,
}: {
  flightId: string
  initialMaps: MapData[]
  supabaseUrl: string
}) {
  const [maps, setMaps] = useState<MapData[]>(initialMaps)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  function imageUrl(storagePath: string) {
    return `${supabaseUrl}/storage/v1/object/public/maps/${storagePath}`
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')

    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const storagePath = `${flightId}/${Date.now()}.${ext}`

    // Upload file to Storage (uses public bucket — no auth needed)
    const { error: uploadError } = await supabase.storage
      .from('maps')
      .upload(storagePath, file, { cacheControl: '3600', upsert: false })

    if (uploadError) {
      setError(uploadError.message)
      setUploading(false)
      return
    }

    // Insert DB row via server API route (uses service role, bypasses RLS)
    const title = file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ')
    const res = await fetch('/api/admin/maps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ flight_id: flightId, title, storage_path: storagePath }),
    })
    const result = await res.json()

    if (!res.ok) {
      setError(result.error ?? 'Failed to save map')
    } else {
      setMaps((prev) => [...prev, result as MapData])
    }
    setUploading(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function deleteMap(mapId: string, storagePath: string) {
    if (!confirm('Delete this map and all its annotations?')) return
    await fetch('/api/admin/maps', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: mapId, storage_path: storagePath }),
    })
    setMaps((prev) => prev.filter((m) => m.id !== mapId))
  }

  function updateMapAnnotations(mapId: string, annotations: Annotation[]) {
    setMaps((prev) =>
      prev.map((m) => (m.id === mapId ? { ...m, annotations } : m))
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleUpload}
          className="hidden"
          id="map-upload"
        />
        <Button
          type="button"
          size="sm"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          <Upload className="w-4 h-4 mr-1.5" />
          {uploading ? 'Uploading…' : 'Upload Map Image'}
        </Button>
        <p className="text-xs text-muted-foreground">PNG, JPG, or TIFF · Any resolution</p>
      </div>
      {error && <p className="text-destructive text-sm">{error}</p>}

      {maps.length === 0 && (
        <div className="text-center py-12 border rounded-lg text-muted-foreground text-sm">
          No maps uploaded yet. Upload an aerial image to get started.
        </div>
      )}

      {maps.map((map) => (
        <div key={map.id} className="border rounded-lg bg-white overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b bg-slate-50">
            <MapTitleEditor mapId={map.id} initialTitle={map.title} />
            <button
              onClick={() => deleteMap(map.id, map.storage_path)}
              className="text-muted-foreground hover:text-destructive transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <AnnotationEditor
            map={map}
            imageUrl={imageUrl(map.storage_path)}
            onAnnotationsChange={(anns) => updateMapAnnotations(map.id, anns)}
          />
        </div>
      ))}
    </div>
  )
}

function MapTitleEditor({ mapId, initialTitle }: { mapId: string; initialTitle: string }) {
  const [title, setTitle] = useState(initialTitle)
  const [editing, setEditing] = useState(false)

  async function save() {
    setEditing(false)
    await fetch('/api/admin/maps', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: mapId, title }),
    })
  }

  if (editing) {
    return (
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => e.key === 'Enter' && save()}
        autoFocus
        className="text-sm font-medium border-b border-primary outline-none bg-transparent"
      />
    )
  }
  return (
    <button onClick={() => setEditing(true)} className="text-sm font-medium hover:text-primary transition-colors">
      {title}
    </button>
  )
}
