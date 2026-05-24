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
  const clientId = typeof body.id === 'string' ? body.id.trim() : ''
  if (!clientId) return NextResponse.json({ error: 'id is required.' }, { status: 400 })

  const service = createServiceClient()

  // ── 1. Find portal users who belong ONLY to this client ──────────────────
  // After the client is deleted their auth account would be orphaned with no
  // access to anything, so we delete it. Users with other client memberships
  // are left untouched.
  const { data: clientUserRows, error: cuError } = await service
    .from('client_users')
    .select('user_id')
    .eq('client_id', clientId)

  if (cuError) return NextResponse.json({ error: cuError.message }, { status: 400 })

  const userIds = (clientUserRows ?? []).map((r) => r.user_id as string)
  const authUsersToDelete: string[] = []

  for (const userId of userIds) {
    const { count } = await service
      .from('client_users')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .neq('client_id', clientId)

    if (count === 0) authUsersToDelete.push(userId)
  }

  // ── 2. Collect storage paths via projects → flights → maps ────────────────
  const { data: projects, error: projectsError } = await service
    .from('projects')
    .select('id')
    .eq('client_id', clientId)

  if (projectsError) return NextResponse.json({ error: projectsError.message }, { status: 400 })

  const projectIds = (projects ?? []).map((p) => p.id as string)
  let storagePaths: string[] = []

  if (projectIds.length > 0) {
    const { data: flights, error: flightsError } = await service
      .from('flights')
      .select('id')
      .in('project_id', projectIds)

    if (flightsError) return NextResponse.json({ error: flightsError.message }, { status: 400 })

    const flightIds = (flights ?? []).map((f) => f.id as string)

    if (flightIds.length > 0) {
      const { data: maps, error: mapsError } = await service
        .from('maps')
        .select('storage_path')
        .in('flight_id', flightIds)

      if (mapsError) return NextResponse.json({ error: mapsError.message }, { status: 400 })

      storagePaths = (maps ?? [])
        .map((m) => m.storage_path)
        .filter((p): p is string => Boolean(p))
    }
  }

  // ── 3. Delete storage files ───────────────────────────────────────────────
  if (storagePaths.length > 0) {
    const { error: storageError } = await service.storage.from('maps').remove(storagePaths)
    if (storageError) return NextResponse.json({ error: storageError.message }, { status: 400 })
  }

  // ── 4. Delete the client row ──────────────────────────────────────────────
  // DB cascade handles: projects → flights → maps → annotations
  //                                        → action_items
  //                   → client_users
  const { error: deleteError } = await service.from('clients').delete().eq('id', clientId)
  if (deleteError) return NextResponse.json({ error: deleteError.message }, { status: 400 })

  // ── 5. Delete orphaned auth users ─────────────────────────────────────────
  // Done after the client row is gone so client_users is already cleared.
  for (const userId of authUsersToDelete) {
    await service.auth.admin.deleteUser(userId)
  }

  return NextResponse.json({ ok: true })
}
