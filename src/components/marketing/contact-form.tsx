'use client'

import { useState } from 'react'

type ServiceType = 'construction' | 'hoa' | 'ondemand' | ''

const serviceLabels: Record<string, string> = {
  construction: 'Construction Site',
  hoa: 'HOA Property',
  ondemand: 'On-Demand Assessment',
}

export default function ContactForm() {
  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    service_type: '' as ServiceType,
    message: '',
    website: '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }))
    }
  }

  function formatPhone(e: React.ChangeEvent<HTMLInputElement>) {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10)
    let formatted = digits
    if (digits.length >= 7) {
      formatted = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
    } else if (digits.length >= 4) {
      formatted = `(${digits.slice(0, 3)}) ${digits.slice(3)}`
    } else if (digits.length >= 1) {
      formatted = `(${digits}`
    }
    setForm((prev) => ({ ...prev, phone: formatted }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      let data: { error?: string; ok?: boolean } = {}
      try { data = await res.json() } catch { /* non-JSON response */ }

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.')
      } else {
        setSuccess(true)
      }
    } catch {
      setError('Unable to send your message. Please check your connection and try again.')
    }
    setLoading(false)
  }

  const inputClass =
    'w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy transition-colors bg-white placeholder:text-gray-400'
  const labelClass = 'block text-xs font-medium text-gray-700 mb-1.5'

  if (success) {
    return (
      <div className="text-center py-12">
        <div className="w-14 h-14 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-green-600" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Message received</h3>
        <p className="text-sm text-gray-500 max-w-xs mx-auto">
          Thanks, {form.name.split(' ')[0]}. We&apos;ll review your request and reach out within one business day.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Full name <span className="text-red-500">*</span></label>
          <input
            type="text"
            placeholder="Jane Smith"
            value={form.name}
            onChange={set('name')}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Company / property name <span className="text-red-500">*</span></label>
          <input
            type="text"
            placeholder="Summit Construction LLC"
            value={form.company}
            onChange={set('company')}
            required
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Email address <span className="text-red-500">*</span></label>
          <input
            type="email"
            placeholder="jane@company.com"
            value={form.email}
            onChange={set('email')}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Phone number</label>
          <input
            type="tel"
            placeholder="(801) 555-0100"
            value={form.phone}
            onChange={formatPhone}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>What are you looking to map?</label>
        <div className="grid grid-cols-3 gap-2">
          {(['construction', 'hoa', 'ondemand'] as ServiceType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setForm((p) => ({ ...p, service_type: p.service_type === type ? '' : type }))}
              className={`py-2 px-3 rounded-md border text-xs font-medium transition-colors ${
                form.service_type === type
                  ? 'border-navy bg-navy text-white'
                  : 'border-gray-200 text-gray-600 hover:border-navy/40 hover:text-navy'
              }`}
            >
              {serviceLabels[type]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={labelClass}>Tell us about your project <span className="text-red-500">*</span></label>
        <textarea
          placeholder="Site address, project scope, how often you'd need flights, any specific concerns you'd like documented…"
          value={form.message}
          onChange={set('message')}
          required
          rows={5}
          className={`${inputClass} resize-none`}
        />
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={set('website')}
        />
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-navy text-white rounded-md px-4 py-3 text-sm font-medium hover:bg-navy-light transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? 'Sending…' : 'Send inquiry'}
      </button>

      <p className="text-xs text-gray-400 text-center">
        We&apos;ll respond within one business day. No spam, ever.
      </p>
    </form>
  )
}
