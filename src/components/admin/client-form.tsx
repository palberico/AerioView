'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Check, Copy } from 'lucide-react'
import { formatPhone } from '@/lib/utils'

function toSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

const inputClass =
  'w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-colors'
const labelClass = 'block text-xs font-medium text-gray-700 mb-1'

interface InitialValues {
  company?: string
  phone?: string
  contactName?: string
  contactEmail?: string
}

export default function ClientForm({ initialValues }: { initialValues?: InitialValues } = {}) {
  const router = useRouter()

  // Company
  const [company, setCompany] = useState(initialValues?.company ?? '')
  const [phone, setPhone]     = useState(initialValues?.phone ?? '')
  const [address, setAddress] = useState('')
  const [city, setCity]       = useState('')
  const [state, setState]     = useState('UT')

  // Primary contact
  const [contactName, setContactName]   = useState(initialValues?.contactName ?? '')
  const [contactEmail, setContactEmail] = useState(initialValues?.contactEmail ?? '')

  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState<{
    clientId: string
    clientSlug: string
    inviteLink: string | null
    emailRateLimited: boolean
  } | null>(null)
  const [copied, setCopied] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/admin/create-client', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company,
          slug:          toSlug(company),
          phone,
          address,
          city,
          state,
          contact_name:  contactName,
          contact_email: contactEmail,
        }),
      })

      const json = await res.json()

      if (!res.ok) {
        setError(json.error ?? `Server error (${res.status})`)
        return
      }

      setSuccess({
        clientId:        json.client_id,
        clientSlug:      json.client_slug,
        inviteLink:      json.invite_link ?? null,
        emailRateLimited: json.email_rate_limited ?? false,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error — please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function copyLink(link: string) {
    await navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // ── Success state ──────────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="bg-white border rounded-lg p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
            <Check className="w-3.5 h-3.5 text-green-700" />
          </div>
          <div>
            <p className="font-medium text-sm">Client created</p>
            {success.emailRateLimited ? (
              <p className="text-xs text-gray-500 mt-0.5">
                Client created, but the invite email was not sent.
              </p>
            ) : success.inviteLink ? (
              <p className="text-xs text-gray-500 mt-0.5">
                This email is already registered — the invite email was not re-sent.
                Copy the link below to share manually.
              </p>
            ) : (
              <p className="text-xs text-gray-500 mt-0.5">
                An invite email has been sent to{' '}
                <span className="font-medium">{contactEmail}</span>.
              </p>
            )}
          </div>
        </div>

        {success.emailRateLimited && (
          <div className="rounded-md bg-amber-50 border border-amber-200 px-4 py-3">
            <p className="text-sm font-medium text-amber-800">Supabase email limit reached</p>
            <p className="text-xs text-amber-700 mt-1">
              Supabase&apos;s free tier allows 3 invite emails per hour. The invite email was not
              sent. Copy the link below and send it to{' '}
              <span className="font-medium">{contactEmail}</span> manually.
            </p>
          </div>
        )}

        {(success.inviteLink || success.emailRateLimited) && (
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={success.inviteLink ?? ''}
              className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-xs bg-gray-50 truncate"
            />
            <button
              onClick={() => copyLink(success.inviteLink!)}
              className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-md border border-gray-200 px-3 py-2 text-xs font-medium hover:bg-gray-50 transition-colors"
            >
              {copied
                ? <Check className="w-3.5 h-3.5 text-green-600" />
                : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}

        <div className="flex gap-2 pt-1">
          <Button size="sm" onClick={() => { router.refresh(); router.push(`/admin/clients/${success.clientId}`) }}>
            View client
          </Button>
          <Button size="sm" variant="outline" onClick={() => { router.refresh(); router.push('/admin/clients') }}>
            All clients
          </Button>
        </div>
      </div>
    )
  }

  // ── Form ───────────────────────────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* Company */}
      <div className="bg-white border rounded-lg p-5 space-y-4">
        <h2 className="text-sm font-semibold text-gray-900">Company</h2>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className={labelClass}>Company name *</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Oakridge Construction"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              placeholder="(555) 555-5555"
              className={inputClass}
            />
          </div>

          <div className="col-span-2">
            <label className={labelClass}>Street address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="123 Main St"
              className={inputClass}
            />
          </div>

          <div className="col-span-1">
            <label className={labelClass}>City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Springfield"
              className={inputClass}
            />
          </div>

          <div className="col-span-1">
            <label className={labelClass}>State</label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="IL"
              maxLength={2}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Primary contact */}
      <div className="bg-white border rounded-lg p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Primary contact</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            This person will receive the invite and can log in to the portal.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Full name</label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Alex Johnson"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Email address *</label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="alex@oakridge.com"
              required
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={loading}>
          {loading ? 'Creating…' : 'Create client & send invite'}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
