'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import ZoomableMap from './zoomable-map'

interface Annotation {
  id: string
  label: string
  description: string | null
  x_pct: number
  y_pct: number
  color: string
}

interface MapData {
  id: string
  title: string
  storage_path: string
  thumbnail_path: string | null
  annotations: Annotation[]
}

export default function MapViewer({ map }: { map: MapData }) {
  const imageUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/maps/${map.storage_path}`

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{map.title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0 sm:p-6 sm:pt-0">
        <ZoomableMap
          imageUrl={imageUrl}
          title={map.title}
          annotations={map.annotations}
        />
      </CardContent>
    </Card>
  )
}
