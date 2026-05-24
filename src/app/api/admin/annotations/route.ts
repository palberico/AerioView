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
  const mapId = typeof body.map_id === 'string' ? body.map_id.trim() : ''
  const label = typeof body.label === 'string' ? body.label.trim() : ''
  const description = typeof body.description === 'string' ? body.description.trim() : ''
  const xPct = typeof body.x_pct === 'number' ? body.x_pct : Number.NaN
  const yPct = typeof body.y_pct === 'number' ? body.y_pct : Number.NaN
  const color = typeof body.color === 'string' && body.color.trim() ? body.color.trim() : '#ef4444'

  if (!mapId || !label) {
    return NextResponse.json({ error: 'map_id and label are required.' }, { status: 400 })
  }

  if (!Number.isFinite(xPct) || xPct < 0 || xPct > 100 || !Number.isFinite(yPct) || yPct < 0 || yPct > 100) {
    return NextResponse.json({ error: 'x_pct and y_pct must be numbers between 0 and 100.' }, { status: 400 })
  }

  const service = createServiceClient()
  const { data, error } = await service
    .from('annotations')
    .insert({
      map_id: mapId,
      label,
      description: description || null,
      x_pct: xPct,
      y_pct: yPct,
      color,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}

export async function DELETE(req: NextRequest) {
  const session = await assertAdmin()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const id = typeof body.id === 'string' ? body.id.trim() : ''
  if (!id) {
    return NextResponse.json({ error: 'id is required.' }, { status: 400 })
  }

  const service = createServiceClient()
  const { error } = await service.from('annotations').delete().eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
