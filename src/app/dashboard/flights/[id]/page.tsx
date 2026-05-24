import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, FileDown, Layers } from 'lucide-react'
import ZoomableMap from '@/components/zoomable-map'
import ActionItemsPanel from '@/components/action-items-panel'
import FlightTimelineStrip from '@/components/flight-timeline-strip'
import type { ActionItemWithAnnotation } from '@/types'

interface Props {
  params: { id: string }
  searchParams: { map?: string }
}

export default async function FlightPortalPage({ params, searchParams }: Props) {
  const supabase = await createClient()

  const { data: flight } = await supabase
    .from('flights')
    .select('*')
    .eq('id', params.id)
    .single()

  if (!flight) notFound()

  const [{ data: maps }, { data: actionItems }, { data: clientFlights }] = await Promise.all([
    supabase
      .from('maps')
      .select('*, annotations(*)')
      .eq('flight_id', params.id)
      .order('created_at'),
    supabase
      .from('action_items')
      .select('*, annotations(label)')
      .eq('flight_id', params.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('flights')
      .select('id, name, flight_date, location_name')
      .eq('project_id', flight.project_id)
      .order('flight_date'),
  ])

  // Resolve active map from URL param or default to first
  const selectedMapId = searchParams?.map
  const activeMap =
    (selectedMapId ? maps?.find((m) => m.id === selectedMapId) : null) ??
    maps?.[0] ??
    null

  const imageUrl = activeMap
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/maps/${activeMap.storage_path}`
    : null

  const openCount = actionItems?.filter((a) => a.status === 'open').length ?? 0

  return (
    <div className="h-full flex flex-col">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="h-14 border-b bg-white flex items-center px-4 gap-3 shrink-0">
        <Link
          href="/dashboard"
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-navy transition-colors shrink-0"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Flights</span>
        </Link>

        <div className="h-4 w-px bg-gray-200 shrink-0" />

        <div className="min-w-0 flex-1">
          <h1 className="text-sm font-medium text-gray-900 truncate">{flight.name}</h1>
          <p className="text-xs text-gray-500 truncate">
            {new Date(flight.flight_date).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
            {flight.location_name && ` · ${flight.location_name}`}
          </p>
        </div>

        {openCount > 0 && (
          <span className="hidden sm:inline text-xs bg-red-50 text-red-600 rounded-full px-2 py-0.5 shrink-0">
            {openCount} open
          </span>
        )}

        <Link
          href={`/api/flights/${params.id}/report`}
          target="_blank"
          className="shrink-0 flex items-center gap-1.5 text-xs border border-gray-200 rounded-md px-2.5 py-1.5 hover:bg-gray-50 transition-colors"
        >
          <FileDown className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Report</span>
        </Link>
      </header>

      {/* ── Map + Actions ──────────────────────────────────────────────────── */}
      <div className="flex-1 min-h-0 flex">

        {/* Map area */}
        <div className="flex-1 min-w-0 flex flex-col bg-slate-900">

          {/* Map selector tabs — shown when flight has multiple maps */}
          {maps && maps.length > 1 && (
            <div className="flex gap-1 px-3 py-2 bg-slate-800 shrink-0 overflow-x-auto scrollbar-hide">
              {maps.map((map) => (
                <Link
                  key={map.id}
                  href={`/dashboard/flights/${params.id}?map=${map.id}`}
                  className={`shrink-0 text-xs px-3 py-1.5 rounded-md transition-colors ${
                    activeMap?.id === map.id
                      ? 'bg-white/20 text-white font-medium'
                      : 'text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {map.title}
                </Link>
              ))}
            </div>
          )}

          {/* Map or empty state */}
          {imageUrl && activeMap ? (
            <div className="flex-1 min-h-0">
              <ZoomableMap
                imageUrl={imageUrl}
                title={activeMap.title}
                annotations={activeMap.annotations ?? []}
                fill
              />
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Layers className="w-12 h-12 text-white/20 mx-auto mb-3" />
                <p className="text-white/40 text-sm">No maps uploaded for this flight yet</p>
              </div>
            </div>
          )}
        </div>

        {/* Action items panel — desktop only, mobile sees it below */}
        <ActionItemsPanel items={(actionItems ?? []) as ActionItemWithAnnotation[]} />
      </div>

      {/* Mobile action items — shown below map on small screens */}
      {(actionItems?.length ?? 0) > 0 && (
        <div className="md:hidden border-t bg-white px-4 py-3 max-h-48 overflow-y-auto shrink-0">
          <p className="text-xs font-medium text-gray-500 mb-2">
            Action Items ({openCount} open)
          </p>
          <div className="space-y-2">
            {actionItems?.filter((a) => a.status !== 'resolved').map((item) => (
              <div key={item.id} className="flex items-start gap-2">
                <span className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                  item.status === 'open' ? 'bg-red-500' : 'bg-amber-500'
                }`} />
                <p className="text-xs text-gray-900">{item.title}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Flight timeline ────────────────────────────────────────────────── */}
      <FlightTimelineStrip
        flights={clientFlights ?? []}
        currentFlightId={params.id}
      />

    </div>
  )
}
