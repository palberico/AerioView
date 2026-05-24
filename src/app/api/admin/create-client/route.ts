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

function toSlug(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export async function POST(req: NextRequest) {
  const session = await assertAdmin()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = await createClient()
  const body = await req.json()
  const company = typeof body.company === 'string' ? body.company.trim() : ''
  const slugBase = toSlug(typeof body.slug === 'string' && body.slug.trim() ? body.slug : company)
  const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
  const address = typeof body.address === 'string' ? body.address.trim() : ''
  const siteContactPhone = typeof body.site_contact_phone === 'string' ? body.site_contact_phone.trim() : ''
  const city = typeof body.city === 'string' ? body.city.trim() : ''
  const state = typeof body.state === 'string' ? body.state.trim().toUpperCase() : ''
  const contactName = typeof body.contact_name === 'string' ? body.contact_name.trim() : ''
  const contactEmail = typeof body.contact_email === 'string' ? body.contact_email.trim().toLowerCase() : ''

  if (!company) {
    return NextResponse.json({ error: 'Company name is required.' }, { status: 400 })
  }

  if (!slugBase) {
    return NextResponse.json({ error: 'A valid company name or slug is required.' }, { status: 400 })
  }

  if (!contactEmail) {
    return NextResponse.json({ error: 'Contact email is required.' }, { status: 400 })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(contactEmail)) {
    return NextResponse.json({ error: 'A valid contact email is required.' }, { status: 400 })
  }

  const service = createServiceClient()
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

  // 2. Invite the user (creates them in auth.users + sends the invite email)
  const { data: inviteData, error: inviteError } = await service.auth.admin.inviteUserByEmail(
    contactEmail,
    { redirectTo: `${baseUrl}/auth/callback` }
  )

  // If user already exists (or email rate limit hit), fall back to generating a magic link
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
      email: contactEmail,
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

  const { data, error } = await supabase.rpc('admin_create_client_with_primary_contact', {
    p_company: company,
    p_slug_base: slugBase,
    p_phone: phone || null,
    p_address: address || null,
    p_site_address: null,
    p_site_contact: null,
    p_contact_user_id: userId,
    p_contact_name: contactName || null,
    p_contact_phone: phone || null,
  })

  if (error || !data) {
    if (shouldDeleteAuthUser) {
      await service.auth.admin.deleteUser(userId)
    }
    return NextResponse.json({ error: error?.message ?? 'Failed to create client.' }, { status: 400 })
  }

  const result = data as { client_id: string; client_slug: string }

  // Save fields not in the RPC signature with a follow-up update
  const extras: Record<string, string> = {}
  if (siteContactPhone) extras.site_contact_phone = siteContactPhone
  if (city)  extras.city  = city
  if (state) extras.state = state

  if (Object.keys(extras).length > 0) {
    await service.from('clients').update(extras).eq('id', result.client_id)
  }

  return NextResponse.json({
    client_id: result.client_id,
    client_slug: result.client_slug,
    invite_link: inviteLink,
    email_rate_limited: emailRateLimited,
  })
}
