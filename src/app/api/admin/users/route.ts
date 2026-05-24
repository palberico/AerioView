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

  const supabase = await createClient()
  const body = await req.json()
  const clientId = typeof body.client_id === 'string' ? body.client_id.trim() : ''
  const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const phone = typeof body.phone === 'string' ? body.phone.trim() : ''

  if (!clientId || !fullName || !email) {
    return NextResponse.json({ error: 'client_id, full_name, and email are required.' }, { status: 400 })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return NextResponse.json({ error: 'A valid email is required.' }, { status: 400 })
  }

  const service = createServiceClient()
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

  // Create the auth user and send the Supabase invite email
  const { data: inviteData, error: inviteError } = await service.auth.admin.inviteUserByEmail(
    email,
    { redirectTo: `${baseUrl}/auth/callback` }
  )

  let userId: string
  let inviteLink: string | null = null
  let shouldDeleteAuthUser = false
  let emailRateLimited = false

  if (inviteError) {
    const isRateLimit = inviteError.status === 429 ||
      inviteError.message.toLowerCase().includes('rate limit')
    if (isRateLimit) emailRateLimited = true

    const { data: linkData, error: linkError } = await service.auth.admin.generateLink({
      type: 'invite',
      email,
      options: { redirectTo: `${baseUrl}/auth/callback` },
    })

    if (linkError) {
      return NextResponse.json({ error: linkError.message }, { status: 400 })
    }

    userId = linkData.user.id
    inviteLink = linkData.properties.action_link
  } else {
    userId = inviteData.user.id
    shouldDeleteAuthUser = true
  }

  const { data, error } = await supabase.rpc('admin_link_user_to_client', {
    p_user_id: userId,
    p_client_id: clientId,
    p_role: 'viewer',
    p_full_name: fullName,
    p_phone: phone || null,
  })

  if (error || !data) {
    if (shouldDeleteAuthUser) {
      await service.auth.admin.deleteUser(userId)
    }
    return NextResponse.json({ error: error?.message ?? 'Failed to link user to client.' }, { status: 400 })
  }

  return NextResponse.json({
    ok: true,
    user_id: userId,
    invite_link: inviteLink,
    email_rate_limited: emailRateLimited,
    status: (data as { status: string }).status,
  })
}
