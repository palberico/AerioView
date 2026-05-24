'use client'

import { Suspense, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

function CallbackHandler() {
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const code = searchParams.get('code')
    if (!code) {
      router.replace('/login')
      return
    }

    const supabase = createClient()
    supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
      if (error) {
        console.error('Auth callback error:', error.message)
        router.replace('/login')
      } else {
        router.replace('/dashboard')
      }
    })
  }, [router, searchParams])

  return <p className="text-muted-foreground text-sm">Signing you in…</p>
}

export default function AuthCallback() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Suspense fallback={<p className="text-muted-foreground text-sm">Loading…</p>}>
        <CallbackHandler />
      </Suspense>
    </div>
  )
}
