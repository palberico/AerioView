'use client'

import { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'

interface Annotation {
  id: string
  label: string
  description: string | null
  x_pct: number
  y_pct: number
  color: string
}

interface Props {
  imageUrl: string
  title: string
  annotations: Annotation[]
  fill?: boolean  // removes aspect ratio and fills parent height (used in portal layout)
}

const MIN_SCALE = 1
const MAX_SCALE = 8

export default function ZoomableMap({ imageUrl, title, annotations, fill = false }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 })
  const [activePin, setActivePin] = useState<string | null>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const scaleRef = useRef(scale)
  const offsetRef = useRef(offset)

  // Keep refs in sync so event listeners can read current values
  useEffect(() => { scaleRef.current = scale }, [scale])
  useEffect(() => { offsetRef.current = offset }, [offset])

  function clamp(ox: number, oy: number, s: number) {
    const el = containerRef.current
    if (!el) return { x: ox, y: oy }
    const maxX = (el.clientWidth * (s - 1)) / 2
    const maxY = (el.clientHeight * (s - 1)) / 2
    return {
      x: Math.max(-maxX, Math.min(maxX, ox)),
      y: Math.max(-maxY, Math.min(maxY, oy)),
    }
  }

  function applyZoom(delta: number) {
    setScale((prev) => {
      const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, prev + delta))
      if (next === MIN_SCALE) setOffset({ x: 0, y: 0 })
      return next
    })
  }

  function reset() {
    setScale(1)
    setOffset({ x: 0, y: 0 })
    setActivePin(null)
  }

  // Attach wheel as non-passive so preventDefault works
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    function onWheel(e: WheelEvent) {
      e.preventDefault()
      applyZoom(e.deltaY < 0 ? 0.5 : -0.5)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  // Attach touch as non-passive so preventDefault works
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const lastTouch = { x: 0, y: 0, dist: 0, active: false }

    function onTouchStart(e: TouchEvent) {
      lastTouch.active = true
      if (e.touches.length === 1) {
        lastTouch.x = e.touches[0].clientX
        lastTouch.y = e.touches[0].clientY
      } else if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX
        const dy = e.touches[0].clientY - e.touches[1].clientY
        lastTouch.dist = Math.hypot(dx, dy)
      }
    }

    function onTouchMove(e: TouchEvent) {
      e.preventDefault()
      if (!lastTouch.active) return
      if (e.touches.length === 1) {
        const dx = e.touches[0].clientX - lastTouch.x
        const dy = e.touches[0].clientY - lastTouch.y
        setOffset((prev) => {
          const s = scaleRef.current
          return clamp(prev.x + dx, prev.y + dy, s)
        })
        lastTouch.x = e.touches[0].clientX
        lastTouch.y = e.touches[0].clientY
      } else if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX
        const dy = e.touches[0].clientY - e.touches[1].clientY
        const dist = Math.hypot(dx, dy)
        applyZoom((dist - lastTouch.dist) * 0.015)
        lastTouch.dist = dist
      }
    }

    function onTouchEnd() { lastTouch.active = false }

    el.addEventListener('touchstart', onTouchStart, { passive: false })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('touchend', onTouchEnd)
    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
    }
  }, [])

  function onMouseDown(e: React.MouseEvent) {
    if (e.button !== 0) return
    setIsDragging(true)
    dragStart.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y }
  }

  function onMouseMove(e: React.MouseEvent) {
    if (!isDragging) return
    const dx = e.clientX - dragStart.current.x
    const dy = e.clientY - dragStart.current.y
    setOffset(clamp(dragStart.current.ox + dx, dragStart.current.oy + dy, scale))
  }

  function onMouseUp() { setIsDragging(false) }

  const activeAnnotation = annotations.find((a) => a.id === activePin) ?? null

  return (
    <div className={
      fullscreen
        ? 'fixed inset-0 z-50 bg-black flex flex-col'
        : fill
          ? 'relative h-full flex flex-col overflow-hidden bg-slate-900'
          : 'relative rounded-xl overflow-hidden bg-slate-900'
    }>

      {/* Map canvas */}
      <div
        ref={containerRef}
        className={`relative select-none overflow-hidden ${(fullscreen || fill) ? 'flex-1' : ''}`}
        style={{
          aspectRatio: (fullscreen || fill) ? undefined : '16/9',
          cursor: isDragging ? 'grabbing' : scale > 1 ? 'grab' : 'default',
        }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onClick={() => setActivePin(null)}
      >
        {/* Scaled layer */}
        <div
          className="absolute inset-0"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
            transformOrigin: 'center center',
            willChange: 'transform',
          }}
        >
          <Image
            src={imageUrl}
            alt={title}
            fill
            className="object-contain pointer-events-none"
            sizes="(max-width: 768px) 100vw, 1200px"
            priority
          />

          {annotations.map((ann) => (
            <button
              key={ann.id}
              onClick={(e) => { e.stopPropagation(); setActivePin(activePin === ann.id ? null : ann.id) }}
              className="absolute flex items-center justify-center w-7 h-7 rounded-full border-2 border-white shadow-lg text-white text-xs font-bold z-10 hover:brightness-110 transition-all"
              style={{
                left: `${ann.x_pct}%`,
                top: `${ann.y_pct}%`,
                backgroundColor: ann.color,
                transform: `translate(-50%, -50%) scale(${1 / scale})`,
              }}
            >
              !
            </button>
          ))}
        </div>

        {/* Toolbar — inside canvas so it stays above the image */}
        <div className="absolute top-2 right-2 z-20 flex gap-1 pointer-events-auto">
          {scale > 1 && (
            <div className="h-8 px-2 rounded-lg bg-black/60 text-white text-xs flex items-center backdrop-blur-sm">
              {Math.round(scale * 100)}%
            </div>
          )}
          <Btn onClick={() => applyZoom(0.6)} title="Zoom in"><ZoomIn className="w-4 h-4" /></Btn>
          <Btn onClick={() => applyZoom(-0.6)} title="Zoom out"><ZoomOut className="w-4 h-4" /></Btn>
          <Btn onClick={reset} title="Reset"><RotateCcw className="w-4 h-4" /></Btn>
          <Btn onClick={() => { setFullscreen(!fullscreen); reset() }} title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}>
            {fullscreen
              ? <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" /></svg>
              : <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" /></svg>
            }
          </Btn>
        </div>

        {/* Annotation popup */}
        {activeAnnotation && (
          <div
            className="absolute z-30 bg-white rounded-xl shadow-xl p-3 text-sm w-52 pointer-events-none"
            style={{
              left: `min(calc(${activeAnnotation.x_pct}% + 18px), calc(100% - 220px))`,
              top: `max(calc(${activeAnnotation.y_pct}% - 10px), 8px)`,
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: activeAnnotation.color }} />
              <p className="font-semibold text-slate-900 leading-tight">{activeAnnotation.label}</p>
            </div>
            {activeAnnotation.description && (
              <p className="text-slate-500 text-xs leading-snug">{activeAnnotation.description}</p>
            )}
          </div>
        )}
      </div>

      {/* Pin legend */}
      {annotations.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-3 py-2 bg-slate-800">
          {annotations.map((ann) => (
            <button
              key={ann.id}
              onClick={() => setActivePin(activePin === ann.id ? null : ann.id)}
              className={`flex items-center gap-1.5 text-xs rounded-full px-2.5 py-1 transition-colors ${
                activePin === ann.id
                  ? 'bg-white/20 text-white'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: ann.color }} />
              {ann.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Btn({ onClick, title, children }: { onClick: () => void; title: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="w-8 h-8 rounded-lg bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors backdrop-blur-sm"
    >
      {children}
    </button>
  )
}
