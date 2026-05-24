'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Trash2, X, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'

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
  annotations: Annotation[]
}

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6']

export default function AnnotationEditor({
  map,
  imageUrl,
  onAnnotationsChange,
}: {
  map: MapData
  imageUrl: string
  onAnnotationsChange: (annotations: Annotation[]) => void
}) {
  const [annotations, setAnnotations] = useState<Annotation[]>(map.annotations)
  const [placing, setPlacing] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  // Pending new pin before label is saved
  const [pending, setPending] = useState<{ x: number; y: number } | null>(null)
  const [pendingLabel, setPendingLabel] = useState('')
  const [pendingDesc, setPendingDesc] = useState('')
  const [pendingColor, setPendingColor] = useState(COLORS[0])

  function handleImageClick(e: React.MouseEvent<HTMLDivElement>) {
    if (!placing) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setPending({ x, y })
    setPendingLabel('')
    setPendingDesc('')
    setPendingColor(COLORS[0])
    setPlacing(false)
  }

  async function savePending() {
    if (!pending || !pendingLabel.trim()) return
    const res = await fetch('/api/admin/annotations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        map_id: map.id,
        label: pendingLabel.trim(),
        description: pendingDesc.trim() || null,
        x_pct: pending.x,
        y_pct: pending.y,
        color: pendingColor,
      }),
    })
    const data = await res.json()
    if (res.ok) {
      const updated = [...annotations, data as Annotation]
      setAnnotations(updated)
      onAnnotationsChange(updated)
    }
    setPending(null)
  }

  async function deleteAnnotation(id: string) {
    await fetch('/api/admin/annotations', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    const updated = annotations.filter((a) => a.id !== id)
    setAnnotations(updated)
    onAnnotationsChange(updated)
    if (selectedId === id) setSelectedId(null)
  }

  const selected = annotations.find((a) => a.id === selectedId)

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {annotations.length} annotation{annotations.length !== 1 ? 's' : ''}
        </p>
        <Button
          type="button"
          size="sm"
          variant={placing ? 'default' : 'outline'}
          onClick={() => { setPlacing(!placing); setPending(null) }}
        >
          {placing ? 'Click on map to place pin' : '+ Add Annotation'}
        </Button>
      </div>

      {/* Map image with pins */}
      <div
        className={`relative w-full overflow-hidden rounded-md bg-slate-100 ${placing ? 'cursor-crosshair' : ''}`}
        style={{ aspectRatio: '16/9' }}
        onClick={handleImageClick}
      >
        <Image
          src={imageUrl}
          alt={map.title}
          fill
          className="object-contain pointer-events-none"
          sizes="(max-width: 768px) 100vw, 900px"
        />

        {/* Existing pins */}
        {annotations.map((ann) => (
          <button
            key={ann.id}
            onClick={(e) => {
              e.stopPropagation()
              setSelectedId(selectedId === ann.id ? null : ann.id)
              setPlacing(false)
              setPending(null)
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border-2 border-white shadow-md hover:scale-110 transition-transform flex items-center justify-center text-white text-xs font-bold z-10"
            style={{ left: `${ann.x_pct}%`, top: `${ann.y_pct}%`, backgroundColor: ann.color }}
            title={ann.label}
          >
            !
          </button>
        ))}

        {/* Pending pin */}
        {pending && (
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border-2 border-white shadow-md bg-gray-400 animate-pulse z-10 pointer-events-none"
            style={{ left: `${pending.x}%`, top: `${pending.y}%` }}
          />
        )}
      </div>

      {/* Pending pin form */}
      {pending && (
        <div className="border rounded-lg p-3 bg-slate-50 space-y-2">
          <p className="text-xs font-medium text-muted-foreground">New annotation</p>
          <input
            type="text"
            value={pendingLabel}
            onChange={(e) => setPendingLabel(e.target.value)}
            placeholder="Label (e.g. Roof crack, Standing water)"
            autoFocus
            className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <input
            type="text"
            value={pendingDesc}
            onChange={(e) => setPendingDesc(e.target.value)}
            placeholder="Description (optional)"
            className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Color:</span>
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setPendingColor(c)}
                className="w-5 h-5 rounded-full border-2 transition-transform hover:scale-110"
                style={{
                  backgroundColor: c,
                  borderColor: pendingColor === c ? '#1e293b' : 'transparent',
                }}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={savePending} disabled={!pendingLabel.trim()}>
              <Check className="w-3.5 h-3.5 mr-1" /> Save
            </Button>
            <Button size="sm" variant="outline" onClick={() => setPending(null)}>
              <X className="w-3.5 h-3.5 mr-1" /> Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Selected pin detail */}
      {selected && (
        <div className="border rounded-lg p-3 bg-slate-50 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <span
              className="mt-0.5 w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: selected.color }}
            />
            <div>
              <p className="text-sm font-medium">{selected.label}</p>
              {selected.description && (
                <p className="text-xs text-muted-foreground mt-0.5">{selected.description}</p>
              )}
              <p className="text-xs text-muted-foreground mt-0.5">
                {selected.x_pct.toFixed(1)}%, {selected.y_pct.toFixed(1)}%
              </p>
            </div>
          </div>
          <button
            onClick={() => deleteAnnotation(selected.id)}
            className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Annotation list */}
      {annotations.length > 0 && !selected && (
        <div className="space-y-1.5">
          {annotations.map((ann) => (
            <div
              key={ann.id}
              className="flex items-center justify-between text-sm border rounded px-3 py-1.5 hover:bg-slate-50 cursor-pointer"
              onClick={() => setSelectedId(ann.id)}
            >
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ann.color }} />
                {ann.label}
              </span>
              <button
                onClick={(e) => { e.stopPropagation(); deleteAnnotation(ann.id) }}
                className="text-muted-foreground hover:text-destructive transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
