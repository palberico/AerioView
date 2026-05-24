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
  const storagePath = typeof body.storage_path === 'string' ? body.storage_path.trim() : ''

  if (!flightId || !title || !storagePath) {
    return NextResponse.json({ error: 'flight_id, title, and storage_path are required.' }, { status: 400 })
  }

  const service = createServiceClient()
  const { data, error } = await service
    .from('maps')
    .insert({ flight_id: flightId, title, storage_path: storagePath })
    .select('*, annotations(*)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}

export async function PATCH(req: NextRequest) {
  const session = await assertAdmin()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const id = typeof body.id === 'string' ? body.id.trim() : ''
  const title = typeof body.title === 'string' ? body.title.trim() : ''

  if (!id || !title) {
    return NextResponse.json({ error: 'id and title are required.' }, { status: 400 })
  }

  const service = createServiceClient()
  const { error } = await service.from('maps').update({ title }).eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const session = await assertAdmin()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const id = typeof body.id === 'string' ? body.id.trim() : ''
  const storagePath = typeof body.storage_path === 'string' ? body.storage_path.trim() : ''

  if (!id || !storagePath) {
    return NextResponse.json({ error: 'id and storage_path are required.' }, { status: 400 })
  }

  const service = createServiceClient()

  await service.storage.from('maps').remove([storagePath])
  const { error } = await service.from('maps').delete().eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
