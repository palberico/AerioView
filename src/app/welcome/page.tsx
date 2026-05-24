'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import PasswordInput from '@/components/ui/password-input'

type Method = 'magic' | 'password'

const inputClass =
  'w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30 focus:border-navy transition-colors'

function Logo() {
  return (
    <div className="flex items-center gap-2 mb-8">
      <svg width="32" height="32" viewBox="0 0 48 48" fill="none">
        <path d="M24 4L42 14.5V33.5L24 44L6 33.5V14.5L24 4Z" fill="#1a2e44" />
        <circle cx="24" cy="24" r="5" fill="white" opacity="0.9" />
      </svg>
      <span className="font-semibold text-navy text-lg tracking-tight">AerioView</span>
    </div>
  )
}

export default function WelcomePage() {
  const router = useRouter()
  const [user, setUser]         = useState<User | null>(null)
  const [profile, setProfile]   = useState<{ full_name: string | null } | null>(null)
  const [client, setClient]     = useState<{ name: string | null; address: string | null } | null>(null)
  const [checking, setChecking] = useState(true)

  const [method, setMethod]     = useState<Method>('magic')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm]   = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { router.replace('/login'); return }
      setUser(user)

      const [{ data: prof }, { data: cu }] = await Promise.all([
        supabase.from('profiles').select('full_name').eq('id', user.id).single(),
        supabase.from('client_users').select('clients(name, address)').eq('user_id', user.id).single(),
      ])

      setProfile(prof)
      // @ts-expect-error nested select typing
      setClient(cu?.clients ?? null)
      setChecking(false)
    })
  }, [router])

  async function handleMagic(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    await supabase.from('profiles').update({ onboarded: true }).eq('id', user!.id)
    localStorage.setItem('login_preference', 'magic')
    router.push('/dashboard')
  }

  async function handlePassword(e: React.FormEvent) {
    e.preventDefault()
    if (password !== confirm) { setError('Passwords do not match.'); return }
    if (password.length < 8)  { setError('Password must be at least 8 characters.'); return }
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) { setError(updateError.message); setLoading(false); return }
    await supabase.from('profiles').update({ onboarded: true, password_set: true }).eq('id', user!.id)
    localStorage.setItem('login_preference', 'password')
    router.push('/dashboard')
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-sm text-gray-400">Loading…</p>
      </div>
    )
  }

  const firstName = profile?.full_name?.split(' ')[0] ?? 'there'

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Logo />

        {/* Greeting */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {firstName}</h1>
          {client?.name && (
            <p className="text-sm text-gray-500 mt-1">
              {client.name}{client.address ? ` · ${client.address}` : ''}
            </p>
          )}
        </div>

        {/* Method toggle */}
        <div className="bg-white border rounded-xl p-1 flex mb-6 shadow-sm">
          <button
            onClick={() => { setMethod('magic'); setError('') }}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
              method === 'magic'
                ? 'bg-navy text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            Magic link
          </button>
          <button
            onClick={() => { setMethod('password'); setError('') }}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
              method === 'password'
                ? 'bg-navy text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            Password
          </button>
        </div>

        {/* Magic link panel */}
        {method === 'magic' && (
          <div className="bg-white border rounded-xl p-6 shadow-sm space-y-4">
            <div>
              <h2 className="font-semibold text-gray-900">Sign in with magic links</h2>
              <p className="text-sm text-gray-500 mt-1">
                Each time you log in, we&apos;ll send a secure one-click link to your email.
                No password to remember — just check your inbox and click the link.
              </p>
            </div>
            <form onSubmit={handleMagic} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Your email</label>
                <input
                  type="email"
                  value={user?.email ?? ''}
                  readOnly
                  className={`${inputClass} bg-gray-50 text-gray-500 cursor-default`}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-navy text-white rounded-md px-3 py-2 text-sm font-medium hover:bg-navy/90 transition-colors disabled:opacity-60"
              >
                {loading ? 'Saving…' : 'Continue with magic links →'}
              </button>
            </form>
          </div>
        )}

        {/* Password panel */}
        {method === 'password' && (
          <div className="bg-white border rounded-xl p-6 shadow-sm space-y-4">
            <div>
              <h2 className="font-semibold text-gray-900">Set a password</h2>
              <p className="text-sm text-gray-500 mt-1">
                Create a password for quick, traditional sign-ins. You can always
                request a magic link from the login page if you forget it.
              </p>
            </div>
            <form onSubmit={handlePassword} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Your email</label>
                <input
                  type="email"
                  value={user?.email ?? ''}
                  readOnly
                  className={`${inputClass} bg-gray-50 text-gray-500 cursor-default`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Choose a password</label>
                <PasswordInput
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Confirm password</label>
                <PasswordInput
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  placeholder="Same password again"
                  autoComplete="new-password"
                  required
                />
              </div>
              {error && <p className="text-xs text-red-600">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-navy text-white rounded-md px-3 py-2 text-sm font-medium hover:bg-navy/90 transition-colors disabled:opacity-60"
              >
                {loading ? 'Saving…' : 'Set password & continue →'}
              </button>
            </form>
          </div>
        )}

        <p className="text-xs text-center text-gray-400 mt-4">
          You can switch between magic links and password from your account settings at any time.
        </p>
      </div>
    </div>
  )
}
