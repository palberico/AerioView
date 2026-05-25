import type { Metadata } from 'next'
import MarketingNav from '@/components/marketing/navbar'
import Hero from '@/components/marketing/hero'
import FadeIn from '@/components/marketing/fade-in'
import ContactForm from '@/components/marketing/contact-form'

export const metadata: Metadata = {
  title: 'AerioView — Drone Mapping for Construction & HOA Properties',
  description:
    'Professional drone aerial mapping for construction sites and HOA properties across Salt Lake Valley, Utah. Same-day annotated maps, action items, and PDF reports delivered to your client portal.',
}

// ── Icon helpers (inline SVG avoids barrel-optimizer issues) ──────────────────

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
  )
}

// ── Section divider ───────────────────────────────────────────────────────────

function Divider() {
  return <div className="h-px bg-black/8 max-w-6xl mx-auto" />
}

// ─────────────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="bg-white text-gray-900">
      <MarketingNav />

      {/* ── 1. HERO ──────────────────────────────────────────────────────── */}
      <Hero />

      {/* ── 2. TRUST BAR ─────────────────────────────────────────────────── */}
      <div className="bg-surface border-b border-black/8">
        <div className="max-w-6xl mx-auto px-6 py-5">
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
            {[
              'FAA Part 107 Certified',
              'Licensed & Insured',
              'DJI Mavic 3E',
              'Same-Day Report Delivery',
              'Salt Lake Valley, Utah',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-gray-500">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-site inline-block shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── 3. SERVICES ──────────────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <FadeIn>
            <div className="mb-14 max-w-xl">
              <p className="text-xs font-medium text-amber-site uppercase tracking-widest mb-3">What we map</p>
              <h2 className="text-3xl sm:text-4xl font-medium text-navy leading-tight">
                Built for the projects<br />that can&apos;t afford surprises.
              </h2>
            </div>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Card 1 */}
            <FadeIn delay={0}>
              <div className="bg-white rounded-xl border border-black/10 p-6 hover:border-navy/30 hover:shadow-md transition-all group h-full">
                <div className="w-10 h-10 rounded-lg bg-navy/8 flex items-center justify-center mb-5 group-hover:bg-navy/12 transition-colors">
                  <svg className="w-5 h-5 text-navy" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m2.25-18v18m13.5-18v18m2.25-18v18M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
                  </svg>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs text-gray-400 mb-3">
                  <span className="w-4 h-px bg-gray-300" />
                  Ongoing coverage · Weekly or bi-weekly
                </div>
                <h3 className="text-base font-medium text-gray-900 mb-2">Construction Site Monitoring</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Track grading, drainage, and structural progress with annotated maps your project manager can actually use — not a folder of raw JPEGs.
                </p>
              </div>
            </FadeIn>

            {/* Card 2 */}
            <FadeIn delay={100}>
              <div className="bg-white rounded-xl border border-black/10 p-6 hover:border-navy/30 hover:shadow-md transition-all group h-full">
                <div className="w-10 h-10 rounded-lg bg-navy/8 flex items-center justify-center mb-5 group-hover:bg-navy/12 transition-colors">
                  <svg className="w-5 h-5 text-navy" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
                  </svg>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs text-gray-400 mb-3">
                  <span className="w-4 h-px bg-gray-300" />
                  Annual or seasonal · Board-ready reports
                </div>
                <h3 className="text-base font-medium text-gray-900 mb-2">HOA Property Inspections</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Roof conditions, parking lot wear, drainage, and landscaping concerns documented from above before they become costly repairs the board has to explain.
                </p>
              </div>
            </FadeIn>

            {/* Card 3 */}
            <FadeIn delay={200}>
              <div className="bg-white rounded-xl border border-black/10 p-6 hover:border-navy/30 hover:shadow-md transition-all group h-full">
                <div className="w-10 h-10 rounded-lg bg-navy/8 flex items-center justify-center mb-5 group-hover:bg-navy/12 transition-colors">
                  <svg className="w-5 h-5 text-navy" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                  </svg>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs text-gray-400 mb-3">
                  <span className="w-4 h-px bg-gray-300" />
                  Single mission · Fast turnaround
                </div>
                <h3 className="text-base font-medium text-gray-900 mb-2">On-Demand Assessments</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Need a flight for bid documentation, a progress dispute, or a one-time review? We&apos;ll fly it and have your annotated report back same day.
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      <Divider />

      {/* ── 4. HOW IT WORKS ──────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-24 px-6 bg-surface">
        <div className="max-w-6xl mx-auto">
          <FadeIn>
            <div className="mb-14 max-w-xl">
              <p className="text-xs font-medium text-amber-site uppercase tracking-widest mb-3">The process</p>
              <h2 className="text-3xl sm:text-4xl font-medium text-navy leading-tight">
                From scheduling to report<br />in a single business day.
              </h2>
            </div>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            {[
              {
                step: '01',
                title: 'Schedule your flight',
                body: 'Contact us with your site address and coverage goals. We handle all FAA requirements, airspace clearances, and coordinate timing with your team — you just show up.',
              },
              {
                step: '02',
                title: 'We fly and process',
                body: 'Our DJI Mavic 3E captures high-resolution imagery across your site. We annotate issues, flag action items, and build your report — all before end of day.',
              },
              {
                step: '03',
                title: 'Review in your portal',
                body: 'Log in to AerioView to see your annotated aerial map, review flagged action items by priority, and download a PDF report ready to share with your board or PM.',
              },
            ].map(({ step, title, body }, i) => (
              <FadeIn key={step} delay={i * 120}>
                <div className="relative">
                  {/* Connector line (desktop only) */}
                  {i < 2 && (
                    <div className="hidden md:block absolute top-5 left-full w-full h-px bg-black/10 -translate-y-px" style={{ width: 'calc(100% - 2.5rem)', left: '2.5rem' }} />
                  )}
                  <div className="w-10 h-10 rounded-full border-2 border-navy/20 flex items-center justify-center text-sm font-medium text-navy mb-5 bg-white">
                    {step}
                  </div>
                  <h3 className="text-base font-medium text-gray-900 mb-2">{title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{body}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. PORTAL FEATURES (parallax navy section) ───────────────────── */}
      <PortalFeaturesSection />

      {/* ── 6. PRICING TEASER ────────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <FadeIn direction="left">
              <p className="text-xs font-medium text-amber-site uppercase tracking-widest mb-3">Pricing</p>
              <h2 className="text-3xl sm:text-4xl font-medium text-navy leading-tight mb-4">
                Transparent, recurring pricing.<br />No surprises.
              </h2>
              <p className="text-sm text-gray-500 leading-relaxed mb-6">
                We work on monthly service agreements — clear scope, consistent delivery,
                no per-flight surprise invoices. On-demand assessments are priced per mission.
              </p>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 bg-navy text-white rounded-md px-5 py-2.5 text-sm font-medium hover:bg-navy-light transition-colors"
              >
                Get a quote
                <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </a>
            </FadeIn>

            <FadeIn direction="right">
              <div className="space-y-3">
                {[
                  { label: 'Recurring coverage', price: 'From $500 / month', note: 'Weekly or bi-weekly flights, annotated maps, action items, portal access' },
                  { label: 'On-demand assessment', price: 'Per flight', note: 'Single mission, same-day report, no commitment' },
                  { label: 'Custom programs', price: 'Contact us', note: 'Multi-site, seasonal schedules, or specialized documentation requirements' },
                ].map(({ label, price, note }) => (
                  <div key={label} className="flex items-start justify-between gap-4 p-4 rounded-xl border border-black/10 bg-surface">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{note}</p>
                    </div>
                    <span className="text-sm font-medium text-navy shrink-0">{price}</span>
                  </div>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      <Divider />

      {/* ── 7. CONTACT ───────────────────────────────────────────────────── */}
      <section id="contact" className="py-24 px-6 bg-surface">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            {/* Left: copy */}
            <FadeIn direction="left">
              <p className="text-xs font-medium text-amber-site uppercase tracking-widest mb-3">Get in touch</p>
              <h2 className="text-3xl sm:text-4xl font-medium text-navy leading-tight mb-4">
                Request a demo flight.
              </h2>
              <p className="text-sm text-gray-500 leading-relaxed mb-8">
                Not sure if drone mapping is right for your project? Tell us about your site
                and we&apos;ll walk you through exactly what a flight covers, what you get in the
                portal, and what it costs.
              </p>
              <div className="space-y-3">
                {[
                  'We respond within one business day',
                  'No sales pressure — just honest answers',
                  'Demo flights available for qualifying sites',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2.5 text-sm text-gray-600">
                    <CheckIcon className="w-4 h-4 text-green-600 shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </FadeIn>

            {/* Right: form */}
            <FadeIn direction="right">
              <div className="bg-white rounded-xl border border-black/10 p-6 sm:p-8">
                <ContactForm />
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── 8. FOOTER ────────────────────────────────────────────────────── */}
      <footer className="bg-[#111e2d] text-white py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            {/* Brand */}
            <div className="flex items-center gap-2.5">
              <svg width="24" height="24" viewBox="0 0 48 48" fill="none">
                <path d="M24 4L42 14.5V33.5L24 44L6 33.5V14.5L24 4Z" fill="white" />
                <circle cx="24" cy="24" r="5" fill="#111e2d" opacity="0.9" />
              </svg>
              <div>
                <span className="font-medium text-sm block">AerioView</span>
                <span className="text-white/40 text-xs">Salt Lake Valley, Utah</span>
              </div>
            </div>

            {/* Links */}
            <div className="flex items-center gap-6 text-sm text-white/50">
              <a href="#contact" className="hover:text-white transition-colors">Contact</a>
              <a href="/login" className="hover:text-white transition-colors">Client login</a>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-white/30">
            <span>© {new Date().getFullYear()} AerioView. All rights reserved.</span>
            <span>FAA Part 107 Certified · Licensed &amp; Insured</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

// ── Portal Features — own component for the parallax navy section ─────────────

function PortalFeaturesSection() {
  return (
    <section className="relative overflow-hidden bg-navy py-24 px-6">
      {/* Static background pattern */}
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,1) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left: feature list */}
          <FadeIn direction="left">
            <p className="text-xs font-medium text-amber-site uppercase tracking-widest mb-3">The AerioView portal</p>
            <h2 className="text-3xl sm:text-4xl font-medium text-white leading-tight mb-4">
              Your team&apos;s view<br />from above. Always on.
            </h2>
            <p className="text-sm text-white/60 leading-relaxed mb-8">
              Every client gets a secure portal with their full flight history. No digging through
              email threads. No shared Dropbox folders.
            </p>
            <ul className="space-y-3">
              {[
                'Annotated aerial maps with precise pin locations',
                'Action items tracked by priority and status',
                'Downloadable PDF reports — board-ready in one click',
                'Full flight history timeline, every visit archived',
                'Secure login — only your team sees your data',
                'Mobile-friendly — review from the jobsite',
              ].map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm text-white/75">
                  <CheckIcon className="w-4 h-4 text-amber-site mt-0.5 shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
          </FadeIn>

          {/* Right: stylized portal preview card */}
          <FadeIn direction="right" delay={100}>
            <div className="rounded-xl border border-white/10 overflow-hidden bg-white/5 backdrop-blur-sm">
              {/* Mock portal header */}
              <div className="border-b border-white/10 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-400/60" />
                  <div className="w-2 h-2 rounded-full bg-amber-400/60" />
                  <div className="w-2 h-2 rounded-full bg-green-400/60" />
                </div>
                <span className="text-xs text-white/30">aerioview.app · Client Portal</span>
                <div />
              </div>
              {/* Mock portal content */}
              <div className="p-5 space-y-3">
                {/* Flight header */}
                <div>
                  <div className="h-4 w-48 bg-white/15 rounded mb-1.5" />
                  <div className="h-3 w-32 bg-white/8 rounded" />
                </div>
                {/* Mock map thumbnail */}
                <div className="rounded-lg bg-white/8 border border-white/10 h-32 flex items-center justify-center">
                  <div className="text-center">
                    <div className="grid grid-cols-5 gap-1 mb-2 opacity-40">
                      {Array.from({ length: 10 }).map((_, i) => (
                        <div key={i} className="w-4 h-3 bg-white/30 rounded-sm" />
                      ))}
                    </div>
                    {/* Mock annotation pin */}
                    <div className="inline-flex items-center gap-1 bg-red-500/80 text-white text-xs rounded-full px-2 py-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-white inline-block" />
                      3 action items
                    </div>
                  </div>
                </div>
                {/* Mock action items */}
                <div className="space-y-1.5">
                  {[
                    { color: 'bg-red-400', label: 'Drainage issue — NW corner', status: 'Open' },
                    { color: 'bg-amber-400', label: 'Grade deviation — sector B', status: 'In Progress' },
                    { color: 'bg-green-400', label: 'Foundation pour complete', status: 'Resolved' },
                  ].map(({ color, label, status }) => (
                    <div key={label} className="flex items-center gap-2 text-xs">
                      <div className={`w-1.5 h-1.5 rounded-full ${color} shrink-0`} />
                      <span className="text-white/60 flex-1 truncate">{label}</span>
                      <span className="text-white/30">{status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
