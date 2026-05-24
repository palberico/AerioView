import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from '@react-pdf/renderer'
import React from 'react'

const styles = StyleSheet.create({
  page: { fontFamily: 'Helvetica', backgroundColor: '#ffffff', padding: 0 },
  cover: { flex: 1, backgroundColor: '#0f172a', padding: 48, justifyContent: 'space-between' },
  coverTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  brandName: { fontSize: 18, fontFamily: 'Helvetica-Bold', color: '#ffffff', letterSpacing: 1 },
  brandTag: { fontSize: 10, color: '#94a3b8', marginTop: 2 },
  coverMeta: { fontSize: 10, color: '#64748b', textAlign: 'right' },
  coverBody: { flex: 1, justifyContent: 'center', paddingVertical: 40 },
  clientName: { fontSize: 13, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 2 },
  flightName: { fontSize: 36, fontFamily: 'Helvetica-Bold', color: '#ffffff', marginBottom: 16, lineHeight: 1.2 },
  divider: { height: 2, backgroundColor: '#3b82f6', width: 48, marginBottom: 20 },
  metaRow: { flexDirection: 'row', gap: 24, marginTop: 4 },
  metaItem: { fontSize: 11, color: '#94a3b8' },
  metaValue: { fontSize: 11, color: '#e2e8f0', marginTop: 2 },
  coverNotes: { fontSize: 11, color: '#cbd5e1', marginTop: 20, lineHeight: 1.5, maxWidth: 480 },
  coverFooter: { fontSize: 9, color: '#475569' },
  contentPage: { padding: 40 },
  pageHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, paddingBottom: 12, borderBottom: '1pt solid #e2e8f0' },
  pageHeaderTitle: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#0f172a' },
  pageHeaderSub: { fontSize: 9, color: '#94a3b8' },
  sectionTitle: { fontSize: 14, fontFamily: 'Helvetica-Bold', color: '#0f172a', marginBottom: 4 },
  sectionSubtitle: { fontSize: 10, color: '#64748b', marginBottom: 16 },
  mapImage: { width: '100%', borderRadius: 4, marginBottom: 8 },
  annotationList: { marginTop: 8, marginBottom: 24 },
  annotationRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 5 },
  annotationDot: { width: 8, height: 8, borderRadius: 4, marginTop: 2 },
  annotationLabel: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#1e293b' },
  annotationDesc: { fontSize: 9, color: '#64748b' },
  tableTitle: { fontSize: 14, fontFamily: 'Helvetica-Bold', color: '#0f172a', marginBottom: 12 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f1f5f9', borderRadius: 4, padding: '6 8', marginBottom: 2 },
  tableRow: { flexDirection: 'row', padding: '6 8', borderBottom: '1pt solid #f1f5f9' },
  tableRowAlt: { flexDirection: 'row', padding: '6 8', backgroundColor: '#f8fafc', borderBottom: '1pt solid #f1f5f9' },
  colTitle: { flex: 3, fontSize: 9 },
  colPriority: { flex: 1, fontSize: 9, textAlign: 'center' },
  colStatus: { flex: 1.2, fontSize: 9, textAlign: 'center' },
  colLocation: { flex: 1.5, fontSize: 9 },
  headerText: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#64748b', textTransform: 'uppercase' },
  cellText: { fontSize: 9, color: '#1e293b' },
  cellMuted: { fontSize: 8, color: '#94a3b8', marginTop: 1 },
  priorityHigh: { color: '#dc2626', fontSize: 9, fontFamily: 'Helvetica-Bold' },
  priorityMedium: { color: '#d97706', fontSize: 9, fontFamily: 'Helvetica-Bold' },
  priorityLow: { color: '#16a34a', fontSize: 9 },
  statusOpen: { color: '#dc2626', fontSize: 9 },
  statusInProgress: { color: '#d97706', fontSize: 9 },
  statusResolved: { color: '#16a34a', fontSize: 9 },
})

const e = React.createElement

interface Annotation { id: string; label: string; description: string | null; x_pct: number; y_pct: number; color: string }
interface MapData { id: string; title: string; storage_path: string; annotations: Annotation[] }
interface ActionItem { id: string; title: string; description: string | null; priority: string; status: string; annotations: { label: string } | null }
interface Flight { id: string; name: string; flight_date: string; location_name: string | null; notes: string | null }
interface Client { name: string }

function priorityStyle(p: string) {
  if (p === 'high') return styles.priorityHigh
  if (p === 'medium') return styles.priorityMedium
  return styles.priorityLow
}
function statusStyle(s: string) {
  if (s === 'open') return styles.statusOpen
  if (s === 'in_progress') return styles.statusInProgress
  return styles.statusResolved
}
function statusLabel(s: string) {
  if (s === 'in_progress') return 'In Progress'
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function buildFlightReport({
  flight, client, maps, actionItems, mapImageUrls, generatedAt,
}: {
  flight: Flight; client: Client; maps: MapData[]; actionItems: ActionItem[]
  mapImageUrls: Record<string, string>; generatedAt: string
}) {
  const flightDate = new Date(flight.flight_date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  const coverPage = e(Page, { key: 'cover', size: 'LETTER', style: styles.page },
    e(View, { style: styles.cover },
      e(View, { style: styles.coverTop },
        e(View, null,
          e(Text, { style: styles.brandName }, 'AERIOVIEW'),
          e(Text, { style: styles.brandTag }, 'Aerial Mapping Report'),
        ),
        e(Text, { style: styles.coverMeta }, `Generated ${generatedAt}`),
      ),
      e(View, { style: styles.coverBody },
        e(Text, { style: styles.clientName }, client.name),
        e(Text, { style: styles.flightName }, flight.name),
        e(View, { style: styles.divider }),
        e(View, { style: styles.metaRow },
          e(View, null, e(Text, { style: styles.metaItem }, 'DATE'), e(Text, { style: styles.metaValue }, flightDate)),
          ...(flight.location_name ? [e(View, null, e(Text, { style: styles.metaItem }, 'LOCATION'), e(Text, { style: styles.metaValue }, flight.location_name))] : []),
          e(View, null, e(Text, { style: styles.metaItem }, 'MAPS'), e(Text, { style: styles.metaValue }, String(maps.length))),
          e(View, null, e(Text, { style: styles.metaItem }, 'ACTION ITEMS'), e(Text, { style: styles.metaValue }, String(actionItems.length))),
        ),
        ...(flight.notes ? [e(Text, { style: styles.coverNotes }, flight.notes)] : []),
      ),
      e(Text, { style: styles.coverFooter }, `Confidential · ${client.name} · AerioView`),
    ),
  )

  const mapPages = maps.map((map) =>
    e(Page, { key: map.id, size: 'LETTER', style: [styles.page, styles.contentPage] },
      // Header
      e(View, { style: styles.pageHeader },
        e(Text, { style: styles.pageHeaderTitle }, flight.name),
        e(Text, { style: styles.pageHeaderSub }, `AerioView · ${client.name}`),
      ),
      e(Text, { style: styles.sectionTitle }, map.title),
      e(Text, { style: styles.sectionSubtitle }, `${flightDate}${flight.location_name ? ` · ${flight.location_name}` : ''}`),
      // Map image
      ...(mapImageUrls[map.id] ? [e(Image, { src: mapImageUrls[map.id], style: styles.mapImage })] : []),
      // Annotations
      ...(map.annotations.length > 0 ? [
        e(View, { style: styles.annotationList },
          ...map.annotations.map((ann) =>
            e(View, { key: ann.id, style: styles.annotationRow },
              e(View, { style: [styles.annotationDot, { backgroundColor: ann.color }] }),
              e(View, null,
                e(Text, { style: styles.annotationLabel }, ann.label),
                ...(ann.description ? [e(Text, { style: styles.annotationDesc }, ann.description)] : []),
              ),
            )
          ),
        ),
      ] : []),
    )
  )

  const actionPage = actionItems.length > 0
    ? [e(Page, { key: 'actions', size: 'LETTER', style: [styles.page, styles.contentPage] },
        e(View, { style: styles.pageHeader },
          e(Text, { style: styles.pageHeaderTitle }, flight.name),
          e(Text, { style: styles.pageHeaderSub }, `AerioView · ${client.name}`),
        ),
        e(Text, { style: styles.tableTitle }, 'Action Items'),
        e(View, { style: styles.tableHeader },
          e(Text, { style: [styles.colTitle, styles.headerText] }, 'Item'),
          e(Text, { style: [styles.colLocation, styles.headerText] }, 'Location'),
          e(Text, { style: [styles.colPriority, styles.headerText] }, 'Priority'),
          e(Text, { style: [styles.colStatus, styles.headerText] }, 'Status'),
        ),
        ...actionItems.map((item, i) =>
          e(View, { key: item.id, style: i % 2 === 0 ? styles.tableRow : styles.tableRowAlt },
            e(View, { style: styles.colTitle },
              e(Text, { style: styles.cellText }, item.title),
              ...(item.description ? [e(Text, { style: styles.cellMuted }, item.description)] : []),
            ),
            e(Text, { style: [styles.colLocation, styles.cellText] }, item.annotations?.label ?? '—'),
            e(Text, { style: [styles.colPriority, priorityStyle(item.priority)] }, item.priority.charAt(0).toUpperCase() + item.priority.slice(1)),
            e(Text, { style: [styles.colStatus, statusStyle(item.status)] }, statusLabel(item.status)),
          )
        ),
      )]
    : []

  return e(
    Document,
    { title: `${flight.name} — AerioView Report`, author: 'AerioView' },
    coverPage,
    ...mapPages,
    ...actionPage,
  )
}
