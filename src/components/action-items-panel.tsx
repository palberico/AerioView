'use client'

import { useState } from 'react'
import type { ActionItemWithAnnotation } from '@/types'

const statusBorderColor: Record<string, string> = {
  open: 'border-l-red-500',
  in_progress: 'border-l-amber-500',
  resolved: 'border-l-green-600',
}

const statusBadge: Record<string, string> = {
  open: 'bg-red-50 text-red-600',
  in_progress: 'bg-amber-50 text-amber-600',
  resolved: 'bg-green-50 text-green-700',
}

const statusLabel: Record<string, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
}

interface Props {
  items: ActionItemWithAnnotation[]
}

export default function ActionItemsPanel({ items }: Props) {
  const [tab, setTab] = useState<'actions' | 'notes'>('actions')

  const sorted = [
    ...items.filter((i) => i.status === 'open'),
    ...items.filter((i) => i.status === 'in_progress'),
    ...items.filter((i) => i.status === 'resolved'),
  ]

  const openCount = items.filter((i) => i.status === 'open').length

  return (
    <aside className="hidden md:flex w-72 shrink-0 flex-col border-l bg-white">
      {/* Tab bar */}
      <div className="flex border-b shrink-0">
        <button
          onClick={() => setTab('actions')}
          className={`flex-1 py-3 text-xs font-medium transition-colors ${
            tab === 'actions'
              ? 'text-navy border-b-2 border-navy'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Action Items{openCount > 0 ? ` (${openCount})` : ''}
        </button>
        <button
          onClick={() => setTab('notes')}
          className={`flex-1 py-3 text-xs font-medium transition-colors ${
            tab === 'notes'
              ? 'text-navy border-b-2 border-navy'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Notes
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {tab === 'actions' ? (
          sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4 py-16">
              <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center mb-3">
                <svg className="w-5 h-5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-900">All clear</p>
              <p className="text-xs text-gray-500 mt-1">No action items for this flight</p>
            </div>
          ) : (
            <div className="divide-y">
              {sorted.map((item) => (
                <div
                  key={item.id}
                  className={`p-3 border-l-[3px] ${statusBorderColor[item.status] ?? 'border-l-gray-300'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-gray-900 leading-snug">{item.title}</p>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full shrink-0 ${statusBadge[item.status] ?? ''}`}>
                      {statusLabel[item.status] ?? item.status}
                    </span>
                  </div>
                  {item.description && (
                    <p className="text-xs text-gray-500 mt-1 leading-snug">{item.description}</p>
                  )}
                  {item.annotations?.label && (
                    <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
                      <span>📍</span> {item.annotations.label}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-1.5">
                    {new Date(item.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-gray-400">Notes coming soon</p>
          </div>
        )}
      </div>
    </aside>
  )
}
