import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000
const MAX_REQUESTS_PER_WINDOW = 5
const requestLog = new Map<string, number[]>()
const allowedServiceTypes = new Set(['construction', 'hoa', 'ondemand'])

function getClientKey(req: NextRequest, email: string) {
  const forwardedFor = req.headers.get('x-forwarded-for')
  const ip = forwardedFor?.split(',')[0]?.trim() || 'unknown'
  return `${ip}:${email || 'anonymous'}`
}

function isRateLimited(key: string, now: number) {
  const attempts = requestLog.get(key) ?? []
  const recentAttempts = attempts.filter((timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS)

  if (recentAttempts.length >= MAX_REQUESTS_PER_WINDOW) {
    requestLog.set(key, recentAttempts)
    return true
  }

  recentAttempts.push(now)
  requestLog.set(key, recentAttempts)
  return false
}


export async function POST(req: NextRequest) {
  const body = await req.json()
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const company = typeof body.company === 'string' ? body.company.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
  const serviceType = typeof body.service_type === 'string' ? body.service_type.trim() : ''
  const message = typeof body.message === 'string' ? body.message.trim() : ''
  const website = typeof body.website === 'string' ? body.website.trim() : ''

  if (website) {
    console.log('[contact] honeypot triggered, website value:', JSON.stringify(website))
    return NextResponse.json({ ok: true })
  }

  if (!name || !company || !email || !message) {
    return NextResponse.json({ error: 'Please fill in all required fields.' }, { status: 400 })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  }

  if (name.length > 120 || company.length > 160 || email.length > 160 || phone.length > 40 || message.length > 5000) {
    return NextResponse.json({ error: 'One or more fields are too long.' }, { status: 400 })
  }

  if (serviceType && !allowedServiceTypes.has(serviceType)) {
    return NextResponse.json({ error: 'Invalid service type.' }, { status: 400 })
  }

  const now = Date.now()
  const rateLimitKey = getClientKey(req, email)
  if (isRateLimited(rateLimitKey, now)) {
    return NextResponse.json(
      { error: 'Too many inquiries from this device. Please try again in a few minutes.' },
      { status: 429 }
    )
  }

  const service = createServiceClient()
  const { error } = await service.from('inquiries').insert({
    name,
    company,
    email,
    phone: phone || null,
    service_type: serviceType || null,
    message,
  })

  if (error) {
    console.error('Inquiry insert error:', error.message)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
