import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'

async function assertAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from('admins').select('user_id').eq('user_id', user.id).single()
  return data ? user : null
}

export async function POST(req: NextRequest) {
  const session = await assertAdmin()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const flightId = typeof body.flight_id === 'string' ? body.flight_id.trim() : ''
  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const description = typeof body.description === 'string' ? body.description.trim() : ''
  const priority = typeof body.priority === 'string' ? body.priority : 'medium'
  const status = typeof body.status === 'string' ? body.status : 'open'
  const annotationId = typeof body.annotation_id === 'string' && body.annotation_id.trim()
    ? body.annotation_id.trim()
    : null

  if (!flightId || !title) {
    return NextResponse.json({ error: 'flight_id and title are required.' }, { status: 400 })
  }

  if (!['low', 'medium', 'high'].includes(priority)) {
    return NextResponse.json({ error: 'priority must be low, medium, or high.' }, { status: 400 })
  }

  if (!['open', 'in_progress', 'resolved'].includes(status)) {
    return NextResponse.json({ error: 'status must be open, in_progress, or resolved.' }, { status: 400 })
  }

  const service = createServiceClient()
  const { data, error } = await service
    .from('action_items')
    .insert({
      flight_id: flightId,
      title,
      description: description || null,
      priority,
      status,
      annotation_id: annotationId,
    })
    .select('*, annotations(label)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}

export async function PATCH(req: NextRequest) {
  const session = await assertAdmin()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id, ...updates } = await req.json()
  if (typeof id !== 'string' || !id.trim()) {
    return NextResponse.json({ error: 'id is required.' }, { status: 400 })
  }

  const nextUpdates: Record<string, string | null> = {}

  if (updates.title !== undefined) {
    if (typeof updates.title !== 'string' || !updates.title.trim()) {
      return NextResponse.json({ error: 'title must be a non-empty string.' }, { status: 400 })
    }
    nextUpdates.title = updates.title.trim()
  }

  if (updates.description !== undefined) {
    if (updates.description !== null && typeof updates.description !== 'string') {
      return NextResponse.json({ error: 'description must be a string or null.' }, { status: 400 })
    }
    nextUpdates.description = updates.description?.trim() || null
  }

  if (updates.priority !== undefined) {
    if (typeof updates.priority !== 'string' || !['low', 'medium', 'high'].includes(updates.priority)) {
      return NextResponse.json({ error: 'priority must be low, medium, or high.' }, { status: 400 })
    }
    nextUpdates.priority = updates.priority
  }

  if (updates.status !== undefined) {
    if (typeof updates.status !== 'string' || !['open', 'in_progress', 'resolved'].includes(updates.status)) {
      return NextResponse.json({ error: 'status must be open, in_progress, or resolved.' }, { status: 400 })
    }
    nextUpdates.status = updates.status
  }

  if (updates.annotation_id !== undefined) {
    if (updates.annotation_id !== null && typeof updates.annotation_id !== 'string') {
      return NextResponse.json({ error: 'annotation_id must be a string or null.' }, { status: 400 })
    }
    nextUpdates.annotation_id = updates.annotation_id?.trim() || null
  }

  if (Object.keys(nextUpdates).length === 0) {
    return NextResponse.json({ error: 'No valid updates provided.' }, { status: 400 })
  }

  const service = createServiceClient()
  const { error } = await service
    .from('action_items')
    .update({ ...nextUpdates, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const session = await assertAdmin()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await req.json()
  const service = createServiceClient()
  const { error } = await service.from('action_items').delete().eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
