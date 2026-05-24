// ─── Enums ────────────────────────────────────────────────────────────────────

export type Priority = 'high' | 'medium' | 'low'
export type ActionItemStatus = 'open' | 'in_progress' | 'resolved'

// ─── Core tables ──────────────────────────────────────────────────────────────

export interface Client {
  id: string
  name: string
  slug: string
  address: string | null
  city: string | null
  state: string | null
  site_contact: string | null
  site_contact_phone: string | null
  created_at: string
}

export interface Profile {
  id: string
  full_name: string | null
  phone: string | null
  password_set: boolean
  onboarded: boolean
  created_at: string
}

export interface ClientUser {
  id: string
  client_id: string
  user_id: string
  role: string
  created_at: string
}

export interface Project {
  id: string
  client_id: string
  name: string
  site_address: string | null
  site_city: string | null
  site_state: string | null
  site_contact: string | null
  site_contact_phone: string | null
  notes: string | null
  created_at: string
}

export interface Flight {
  id: string
  project_id: string
  name: string
  flight_date: string
  location_name: string | null
  notes: string | null
  created_at: string
}

export interface AerialMap {
  id: string
  flight_id: string
  title: string
  storage_path: string
  created_at: string
}

export interface Annotation {
  id: string
  map_id: string
  label: string
  description: string | null
  x_pct: number
  y_pct: number
  color: string
  created_at: string
}

export interface ActionItem {
  id: string
  flight_id: string
  annotation_id: string | null
  title: string
  description: string | null
  priority: Priority
  status: ActionItemStatus
  created_at: string
  updated_at: string
}

// ─── With nested relations ─────────────────────────────────────────────────────

export interface AerialMapWithAnnotations extends AerialMap {
  annotations: Annotation[]
}

export interface ActionItemWithAnnotation extends ActionItem {
  annotations: { label: string } | null
}

export interface FlightWithCounts extends Flight {
  action_items: { count: number }[]
  maps: { count: number }[]
}

export interface ProjectWithCounts extends Project {
  flights: { count: number }[]
}

// ─── Insert types (omit generated fields) ─────────────────────────────────────

export type NewFlight = Omit<Flight, 'id' | 'created_at'>
export type NewProject = Omit<Project, 'id' | 'created_at'>
export type NewMap = Omit<AerialMap, 'id' | 'created_at'>
export type NewAnnotation = Omit<Annotation, 'id' | 'created_at'>
export type NewActionItem = Omit<ActionItem, 'id' | 'created_at' | 'updated_at'>
