import Link from 'next/link'
import { Calendar } from 'lucide-react'
import type { Flight } from '@/types'

interface Props {
  flights: Pick<Flight, 'id' | 'name' | 'flight_date' | 'location_name'>[]
  currentFlightId: string
}

export default function FlightTimelineStrip({ flights, currentFlightId }: Props) {
  if (flights.length === 0) return null

  return (
    <div className="shrink-0 border-t bg-white">
      <div className="flex items-center justify-between px-4 py-2 border-b">
        <span className="text-xs font-medium text-gray-500">Flight history</span>
        <span className="text-xs text-gray-400">
          {flights.length} {flights.length === 1 ? 'flight' : 'flights'}
        </span>
      </div>
      <div className="flex gap-2 px-4 py-3 overflow-x-auto scrollbar-hide">
        {flights.map((flight) => {
          const isCurrent = flight.id === currentFlightId
          return (
            <Link
              key={flight.id}
              href={`/dashboard/flights/${flight.id}`}
              className={`shrink-0 w-28 rounded-lg border-2 p-2 transition-colors ${
                isCurrent
                  ? 'border-navy bg-blue-50'
                  : 'border-transparent bg-gray-50 hover:border-gray-200 hover:bg-white'
              }`}
            >
              {/* Thumbnail placeholder — replaced with real thumbnails after MapLibre */}
              <div className="w-full h-14 rounded bg-slate-200 mb-1.5 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-slate-400" />
              </div>
              <p className={`text-xs font-medium truncate ${isCurrent ? 'text-navy' : 'text-gray-900'}`}>
                {flight.name}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {new Date(flight.flight_date).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
