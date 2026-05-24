import { NextRequest, NextResponse } from 'next/server'
import React from 'react'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { renderToBuffer } from '@react-pdf/renderer'
import { buildFlightReport } from '@/lib/pdf/flight-report'

interface Props { params: { id: string } }

export async function GET(_req: NextRequest, { params }: Props) {
  // Auth check — must be logged in
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Authorize via RLS first so unauthorized users cannot probe flight existence.
  const { data: flight } = await supabase
    .from('flights')
    .select('*, projects(name, clients(name))')
    .eq('id', params.id)
    .single()

  if (!flight) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const project = flight.projects as { name: string; clients: { name: string } | null } | null
  const client = project?.clients ?? { name: 'Unknown Client' }

  const service = createServiceClient()

  // Fetch maps + annotations
  const { data: maps } = await supabase
    .from('maps')
    .select('*, annotations(*)')
    .eq('flight_id', params.id)
    .order('created_at')

  // Fetch action items
  const { data: actionItems } = await supabase
    .from('action_items')
    .select('*, annotations(label)')
    .eq('flight_id', params.id)
    .order('created_at', { ascending: false })

  // Fetch each map image as base64 for embedding in PDF
  const mapImageUrls: Record<string, string> = {}
  await Promise.all(
    (maps ?? []).map(async (map) => {
      try {
        const { data } = await service.storage
          .from('maps')
          .download(map.storage_path)
        if (data) {
          const buffer = await data.arrayBuffer()
          const base64 = Buffer.from(buffer).toString('base64')
          const mime = map.storage_path.endsWith('.png') ? 'image/png' : 'image/jpeg'
          mapImageUrls[map.id] = `data:${mime};base64,${base64}`
        }
      } catch {
        // Skip image if it fails — report still generates
      }
    })
  )

  const generatedAt = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  })

  const element = buildFlightReport({
    flight,
    client,
    maps: maps ?? [],
    actionItems: actionItems ?? [],
    mapImageUrls,
    generatedAt,
  }) as unknown as React.ReactElement<import('@react-pdf/renderer').DocumentProps>

  const buffer = await renderToBuffer(element)
  const filename = `${flight.name.replace(/[^a-zA-Z0-9]/g, '-')}-report.pdf`

  return new NextResponse(buffer as unknown as BodyInit, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  })
}
