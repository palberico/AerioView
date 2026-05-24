'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Trash2 } from 'lucide-react'

interface ClientUser {
  id: string
  user_id: string
  role: string
  user: { email: string } | null
}

export default function ClientUserManager({
  clientId,
  initialUsers,
}: {
  clientId: string
  initialUsers: ClientUser[]
}) {
  const router = useRouter()
  const [users, setUsers] = useState(initialUsers)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function addUser(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    const supabase = createClient()

    // Look up user by email via auth admin — not available client-side.
    // Instead, invite via a magic-link and create the client_user row
    // using an RPC that accepts email and client_id.
    const { data, error: rpcError } = await supabase.rpc('add_client_user_by_email', {
      p_email: email.toLowerCase().trim(),
      p_client_id: clientId,
    })

    if (rpcError) {
      setError(rpcError.message)
    } else if (data) {
      const result = data as { status: 'created' | 'already_exists'; membership_id: string; role: string }
      if (result.status === 'already_exists') {
        setMessage('That user is already linked to this client.')
      } else {
        setMessage('User added successfully.')
      }
      setEmail('')
      router.refresh()
    }
    setLoading(false)
  }

  async function removeUser(id: string) {
    const supabase = createClient()
    await supabase.from('client_users').delete().eq('id', id)
    setUsers((prev) => prev.filter((u) => u.id !== id))
    router.refresh()
  }

  return (
    <div className="space-y-4">
      {users.length > 0 && (
        <div className="border rounded-lg overflow-hidden bg-white divide-y">
          {users.map((u) => (
            <div key={u.id} className="flex items-center justify-between px-4 py-2.5">
              <div>
                <p className="text-sm">{u.user?.email ?? u.user_id}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{u.role}</Badge>
                <button
                  onClick={() => removeUser(u.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={addUser} className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="client@email.com"
          required
          className="flex-1 border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <Button type="submit" size="sm" disabled={loading}>
          {loading ? 'Adding…' : 'Add User'}
        </Button>
      </form>
      {message && <p className="text-xs text-emerald-600">{message}</p>}
      {error && <p className="text-destructive text-xs">{error}</p>}
    </div>
  )
}
