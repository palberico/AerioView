import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code      = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type      = searchParams.get('type')
  const error     = searchParams.get('error')

  // If Supabase returned an error (e.g. expired link), send to login
  if (error) {
    return NextResponse.redirect(`${origin}/login`)
  }

  const cookieStore = await cookies()

  // Capture every cookie written during auth so we can attach them
  // explicitly to the redirect response. Next.js Route Handlers do NOT
  // automatically forward next/headers cookie mutations onto a
  // NextResponse.redirect(), so we must do it ourselves.
  const writtenCookies: Array<{ name: string; value: string; options: CookieOptions }> = []

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
            writtenCookies.push({ name, value, options: options ?? {} })
          })
        },
      },
    }
  )

  let authFailed = false

  if (code) {
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
    if (exchangeError) authFailed = true
  } else if (tokenHash && type) {
    const { error: otpError } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as 'invite' | 'magiclink' | 'recovery' | 'email',
    })
    if (otpError) authFailed = true
  } else {
    authFailed = true
  }

  if (authFailed) {
    return NextResponse.redirect(`${origin}/login`)
  }

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(`${origin}/login`)
  }

  // New invitees (onboarded = false) go to /welcome to choose login method
  const { data: profile } = await supabase
    .from('profiles')
    .select('onboarded')
    .eq('id', user.id)
    .single()

  let destination: string
  if (!profile?.onboarded) {
    destination = `${origin}/welcome`
  } else {
    const { data: adminRow } = await supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', user.id)
      .single()
    destination = `${origin}${adminRow ? '/admin' : '/dashboard'}`
  }

  // Build the redirect and attach the session cookies explicitly
  const response = NextResponse.redirect(destination)
  writtenCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options)
  })
  return response
}
