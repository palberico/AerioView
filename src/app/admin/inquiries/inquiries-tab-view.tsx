'use client'

import { useState } from 'react'
import { Mail, Phone, Building2, Calendar, CheckCheck, Trash2, UserPlus } from 'lucide-react'
import { deleteInquiry, markResponded, createClientFromInquiry } from './actions'

interface Inquiry {
  id: string
  name: string
  company: string
  email: string
  phone: string | null
  service_type: string | null
  message: string
  created_at: string
  responded_at: string | null
  converted_at: string | null
}

const serviceLabels: Record<string, string> = {
  construction: 'Construction Site',
  hoa: 'HOA Property',
  ondemand: 'On-Demand Assessment',
}

function InquiryCard({ inq, showResponded }: { inq: Inquiry; showResponded?: boolean }) {
  return (
    <div className="rounded-lg border bg-white p-5 space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-semibold text-gray-900">{inq.name}</p>
            {showResponded && inq.responded_at && (
              <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 border border-green-200 rounded-full px-2 py-0.5">
                <CheckCheck className="w-3 h-3" />
                Read
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
            <Building2 className="w-3.5 h-3.5 shrink-0" />
            {inq.company}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {inq.service_type && (
            <span className="text-xs bg-navy/8 text-navy rounded-full px-2.5 py-1 font-medium">
              {serviceLabels[inq.service_type] ?? inq.service_type}
            </span>
          )}
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="w-3.5 h-3.5" />
            {new Date(inq.created_at).toLocaleDateString('en-US', {
              month: 'short', day: 'numeric', year: 'numeric',
            })}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-sm">
        <a href={`mailto:${inq.email}`} className="flex items-center gap-1.5 text-blue-600 hover:underline">
          <Mail className="w-3.5 h-3.5" />
          {inq.email}
        </a>
        {inq.phone && (
          <a href={`tel:${inq.phone}`} className="flex items-center gap-1.5 text-gray-600 hover:text-gray-900">
            <Phone className="w-3.5 h-3.5" />
            {inq.phone}
          </a>
        )}
      </div>

      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap border-t pt-3">
        {inq.message}
      </p>

      <div className="flex items-center gap-2 pt-1 border-t">
        {!inq.responded_at && (
          <form action={markResponded.bind(null, inq.id)}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 text-xs text-green-700 hover:text-green-800 border border-green-200 hover:border-green-300 bg-green-50 hover:bg-green-100 rounded-md px-3 py-1.5 transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark as read
            </button>
          </form>
        )}
        {showResponded && (
          inq.converted_at ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-gray-400 border border-gray-200 bg-gray-50 rounded-md px-3 py-1.5 cursor-not-allowed">
              <UserPlus className="w-3.5 h-3.5" />
              Client created
            </span>
          ) : (
            <form action={createClientFromInquiry.bind(null, inq.id, {
              company: inq.company,
              name: inq.name,
              email: inq.email,
              phone: inq.phone,
            })}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 text-xs bg-navy text-white hover:bg-navy/90 rounded-md px-3 py-1.5 transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Create client
              </button>
            </form>
          )
        )}
        <form action={deleteInquiry.bind(null, inq.id)}>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 bg-red-50 hover:bg-red-100 rounded-md px-3 py-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </form>
      </div>
    </div>
  )
}

export default function InquiriesTabView({ inquiries }: { inquiries: Inquiry[] }) {
  const [tab, setTab] = useState<'new' | 'read'>('new')

  const newInquiries  = inquiries.filter((i) => !i.responded_at)
  const readInquiries = inquiries.filter((i) =>  i.responded_at)

  const tabClass = (active: boolean) =>
    `relative px-4 py-2 text-sm font-medium transition-colors rounded-md ${
      active
        ? 'bg-white text-navy shadow-sm'
        : 'text-gray-500 hover:text-gray-700'
    }`

  return (
    <>
      {/* Tab bar */}
      <div className="inline-flex items-center gap-1 bg-gray-100 rounded-lg p-1 mb-5">
        <button onClick={() => setTab('new')} className={tabClass(tab === 'new')}>
          New
          {newInquiries.length > 0 && (
            <span className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-red-500 text-white text-xs font-semibold">
              {newInquiries.length > 9 ? '9+' : newInquiries.length}
            </span>
          )}
        </button>
        <button onClick={() => setTab('read')} className={tabClass(tab === 'read')}>
          Read
          {readInquiries.length > 0 && (
            <span className="ml-1.5 inline-flex items-center justify-center min-w-[1rem] h-4 rounded-full bg-gray-400 text-white text-xs font-semibold px-1">
              {readInquiries.length}
            </span>
          )}
        </button>
      </div>

      {/* Tab content */}
      {tab === 'new' && (
        newInquiries.length === 0 ? (
          <div className="rounded-lg border bg-white p-12 text-center text-muted-foreground text-sm">
            No new inquiries.
          </div>
        ) : (
          <div className="space-y-3">
            {newInquiries.map((inq) => <InquiryCard key={inq.id} inq={inq} />)}
          </div>
        )
      )}

      {tab === 'read' && (
        readInquiries.length === 0 ? (
          <div className="rounded-lg border bg-white p-12 text-center text-muted-foreground text-sm">
            No read inquiries yet.
          </div>
        ) : (
          <div className="space-y-3">
            {readInquiries.map((inq) => <InquiryCard key={inq.id} inq={inq} showResponded />)}
          </div>
        )
      )}
    </>
  )
}
