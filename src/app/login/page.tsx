'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import PasswordInput from '@/components/ui/password-input'

type Mode = 'password' | 'magic'

function Logo() {
  return (
    <div className="text-center mb-8">
      <div className="mx-auto mb-4 w-12 h-12 flex items-center justify-center">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          <path d="M24 4L42 14.5V33.5L24 44L6 33.5V14.5L24 4Z" fill="#1a2e44" />
          <circle cx="24" cy="24" r="5" fill="white" opacity="0.9" />
        </svg>
      </div>
      <h1 className="text-lg font-medium text-navy tracking-tight">AerioView</h1>
      <p className="text-sm text-gray-500 mt-1">Aerial intelligence for construction.</p>
    </div>
  )
}

const inputClass =
  'w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30 focus:border-navy transition-colors'
const labelClass = 'text-xs font-medium text-gray-700 block mb-1'

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<Mode>('password')

  // Handle Supabase implicit-flow tokens delivered as hash fragments.
  // When an invite or magic link is clicked, Supabase may redirect to
  // /login#access_token=...&refresh_token=...&type=invite|magiclink
  // The hash is invisible to the server, so we handle it here client-side.
  useEffect(() => {
    const hash = window.location.hash
    if (!hash) return
    const params = new URLSearchParams(hash.slice(1))
    const accessToken  = params.get('access_token')
    const refreshToken = params.get('refresh_token')
    if (!accessToken || !refreshToken) return

    const supabase = createClient()
    supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
      .then(async ({ data, error }) => {
        if (error || !data.user) return
        // Clear the hash so tokens don't linger in browser history
        window.history.replaceState(null, '', window.location.pathname)
        const { data: profile } = await supabase
          .from('profiles').select('onboarded').eq('id', data.user.id).single()
        router.replace(profile?.onboarded ? '/dashboard' : '/welcome')
      })
  }, [router])

  useEffect(() => {
    const saved = localStorage.getItem('login_preference')
    if (saved === 'magic') setMode('magic')
  }, [])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  function switchMode(m: Mode) {
    setMode(m)
    setError('')
    setSent(false)
  }

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message === 'Invalid login credentials'
        ? 'Incorrect email or password.'
        : error.message)
    } else {
      localStorage.setItem('login_preference', 'password')
      router.push('/dashboard')
    }
    setLoading(false)
  }

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    })

    if (error) {
      setError(error.message)
    } else {
      setSent(true)
      localStorage.setItem('login_preference', 'magic')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface">
      <div className="w-full max-w-sm bg-white rounded-xl border border-black/10 p-8 shadow-sm">
        <Logo />

        {mode === 'password' && (
          <form onSubmit={handlePasswordLogin} className="flex flex-col gap-3">
            <div>
              <label className={labelClass}>Email address</label>
              <input
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Password</label>
              <PasswordInput
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-navy text-white rounded-md px-3 py-2 text-sm font-medium hover:bg-navy-light transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-1"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
            <button
              type="button"
              onClick={() => switchMode('magic')}
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors text-center mt-1"
            >
              Sign in with a magic link instead
            </button>
          </form>
        )}

        {mode === 'magic' && !sent && (
          <form onSubmit={handleMagicLink} className="flex flex-col gap-3">
            <div>
              <label className={labelClass}>Email address</label>
              <input
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className={inputClass}
              />
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-navy text-white rounded-md px-3 py-2 text-sm font-medium hover:bg-navy-light transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-1"
            >
              {loading ? 'Sending…' : 'Send magic link'}
            </button>
            <button
              type="button"
              onClick={() => switchMode('password')}
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors text-center mt-1"
            >
              Sign in with a password instead
            </button>
          </form>
        )}

        {mode === 'magic' && sent && (
          <div className="text-center py-2">
            <p className="text-sm font-medium text-gray-900">Check your email</p>
            <p className="text-xs text-gray-500 mt-1">
              We sent a login link to <span className="font-medium">{email}</span>
            </p>
            <button
              onClick={() => switchMode('password')}
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors mt-4 block mx-auto"
            >
              Back to sign-in
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
