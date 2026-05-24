import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'

async function assertAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', user.id)
    .single()
  return data ? user : null
}

export async function DELETE(req: NextRequest) {
  const session = await assertAdmin()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const flightId = typeof body.id === 'string' ? body.id.trim() : ''

  if (!flightId) {
    return NextResponse.json({ error: 'id is required.' }, { status: 400 })
  }

  const service = createServiceClient()

  const { data: maps, error: mapsError } = await service
    .from('maps')
    .select('storage_path')
    .eq('flight_id', flightId)

  if (mapsError) {
    return NextResponse.json({ error: mapsError.message }, { status: 400 })
  }

  const storagePaths = (maps ?? [])
    .map((map) => map.storage_path)
    .filter((path): path is string => Boolean(path))

  if (storagePaths.length > 0) {
    const { error: storageError } = await service.storage.from('maps').remove(storagePaths)
    if (storageError) {
      return NextResponse.json({ error: storageError.message }, { status: 400 })
    }
  }

  const { error } = await service.from('flights').delete().eq('id', flightId)
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  return NextResponse.json({ ok: true })
}
