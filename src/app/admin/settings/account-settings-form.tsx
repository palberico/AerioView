'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import PasswordInput from '@/components/ui/password-input'
import { KeyRound, Mail } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function AccountSettingsForm({
  userId,
  passwordSet: initialPasswordSet,
}: {
  userId: string
  passwordSet: boolean
}) {
  const [mode, setMode]       = useState<'magic' | 'password'>(initialPasswordSet ? 'password' : 'magic')
  const [newPassword, setNew] = useState('')
  const [confirm, setConfirm] = useState('')
  const [saving, setSaving]   = useState(false)
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null)

  const inputClass =
    'w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-colors'

  function handleToggle(next: 'magic' | 'password') {
    if (next === mode) return
    setMode(next)
    setMessage(null)
    setNew('')
    setConfirm('')
  }

  async function handleSetPassword(e: React.FormEvent) {
    e.preventDefault()
    setMessage(null)

    if (newPassword.length < 8) {
      setMessage({ type: 'error', text: 'Password must be at least 8 characters.' })
      return
    }
    if (newPassword !== confirm) {
      setMessage({ type: 'error', text: 'Passwords do not match.' })
      return
    }

    setSaving(true)
    const supabase = createClient()

    const { error: authError } = await supabase.auth.updateUser({ password: newPassword })
    if (authError) {
      setMessage({ type: 'error', text: authError.message })
      setSaving(false)
      return
    }

    const { error: profileError } = await supabase
      .from('profiles')
      .update({ password_set: true })
      .eq('id', userId)

    if (profileError) {
      setMessage({ type: 'error', text: profileError.message })
      setSaving(false)
      return
    }

    setNew('')
    setConfirm('')
    setMessage({ type: 'ok', text: 'Password saved. You can now log in with email + password.' })
    setSaving(false)
  }

  async function handleSwitchToMagic() {
    setSaving(true)
    setMessage(null)
    const supabase = createClient()

    const { error } = await supabase
      .from('profiles')
      .update({ password_set: false })
      .eq('id', userId)

    if (error) {
      setMessage({ type: 'error', text: error.message })
      setMode('password') // revert toggle
    } else {
      setMessage({ type: 'ok', text: 'Switched to magic link login.' })
    }
    setSaving(false)
  }

  return (
    <div className="space-y-6">
      <div className="border rounded-lg p-5 bg-white space-y-5">
        <div>
          <h2 className="text-sm font-semibold mb-1">Login Method</h2>
          <p className="text-xs text-muted-foreground">Choose how you sign in to the admin panel.</p>
        </div>

        {/* Toggle */}
        <div className="inline-flex rounded-lg border bg-slate-50 p-1 gap-1">
          <button
            type="button"
            onClick={() => handleToggle('magic')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all',
              mode === 'magic'
                ? 'bg-white shadow-sm text-navy border border-slate-200'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            <Mail className="w-3.5 h-3.5" />
            Magic Link
          </button>
          <button
            type="button"
            onClick={() => handleToggle('password')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all',
              mode === 'password'
                ? 'bg-white shadow-sm text-navy border border-slate-200'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            <KeyRound className="w-3.5 h-3.5" />
            Password
          </button>
        </div>

        {/* Content under toggle */}
        {mode === 'magic' && initialPasswordSet && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              A one-time login link will be emailed to you each time you sign in. Your existing password will no longer be used.
            </p>
            <Button size="sm" disabled={saving} onClick={handleSwitchToMagic}>
              {saving ? 'Saving…' : 'Confirm switch to magic link'}
            </Button>
          </div>
        )}

        {mode === 'magic' && !initialPasswordSet && (
          <p className="text-sm text-muted-foreground">
            A one-time login link is emailed to you each time you sign in. No password required.
          </p>
        )}

        {mode === 'password' && (
          <form onSubmit={handleSetPassword} className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {initialPasswordSet
                ? 'Update your password below.'
                : 'Set a password to use alongside or instead of magic link login.'}
            </p>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {initialPasswordSet ? 'New password' : 'Password'}
              </label>
              <PasswordInput
                value={newPassword}
                onChange={(e) => setNew(e.target.value)}
                autoComplete="new-password"
                placeholder="At least 8 characters"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Confirm password</label>
              <PasswordInput
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <Button type="submit" size="sm" disabled={saving || !newPassword}>
              {saving ? 'Saving…' : initialPasswordSet ? 'Update password' : 'Set password'}
            </Button>
          </form>
        )}

        {message && (
          <p className={`text-sm ${message.type === 'ok' ? 'text-green-600' : 'text-red-600'}`}>
            {message.text}
          </p>
        )}
      </div>
    </div>
  )
}
