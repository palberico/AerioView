'use client'

import { useEffect, useRef } from 'react'

export default function Hero() {
  const bgRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onScroll() {
      const y = window.scrollY
      if (bgRef.current) bgRef.current.style.transform = `translateY(${y * 0.45}px)`
      if (contentRef.current) contentRef.current.style.transform = `translateY(${y * 0.12}px)`
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section className="relative h-screen flex items-center overflow-hidden bg-[#111e2d]">

      {/* ── Parallax background ─────────────────────────────────────────── */}
      <div
        ref={bgRef}
        className="absolute will-change-transform"
        style={{ top: '-25%', left: '-10%', right: '-10%', bottom: '-25%' }}
      >
        {/* Dot grid */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
        {/* Radial glow top-left */}
        <div
          className="absolute"
          style={{
            top: '-10%',
            left: '-10%',
            width: '60%',
            height: '60%',
            background: 'radial-gradient(ellipse at center, rgba(26,46,68,0.9) 0%, transparent 70%)',
          }}
        />
        {/* Amber accent line */}
        <div
          className="absolute left-0 right-0 h-px opacity-20"
          style={{ top: '38%', background: 'linear-gradient(90deg, transparent 0%, #E8A020 30%, #E8A020 70%, transparent 100%)' }}
        />
        {/* Faint diagonal survey lines */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.04]" preserveAspectRatio="none">
          <line x1="0" y1="30%" x2="100%" y2="55%" stroke="white" strokeWidth="1" />
          <line x1="0" y1="60%" x2="100%" y2="35%" stroke="white" strokeWidth="1" />
          <line x1="20%" y1="0" x2="35%" y2="100%" stroke="white" strokeWidth="1" />
          <line x1="65%" y1="0" x2="80%" y2="100%" stroke="white" strokeWidth="1" />
        </svg>
      </div>

      {/* ── Parallax content ────────────────────────────────────────────── */}
      <div ref={contentRef} className="relative z-10 w-full will-change-transform">
        <div className="max-w-6xl mx-auto px-6">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 text-xs text-amber-site border border-amber-site/30 rounded-full px-3 py-1.5 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-site inline-block" />
            FAA Part 107 Certified · Serving Salt Lake Valley, Utah
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-medium text-white leading-[1.08] tracking-tight mb-4">
            See every corner<br />
            <span className="text-amber-site">of your site.</span>
          </h1>
          <p className="text-xl sm:text-2xl font-medium text-white/50 mb-8 tracking-tight">
            Before problems become costly.
          </p>

          {/* Body */}
          <p className="text-base sm:text-lg text-white/65 max-w-xl mb-10 leading-relaxed">
            Professional drone mapping for construction sites and HOA properties across
            Salt Lake Valley. Annotated maps, action items, and PDF reports — in your
            client portal the same day we fly.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2 bg-amber-site text-white rounded-md px-6 py-3 text-sm font-medium hover:brightness-110 transition-all"
            >
              Request a demo flight
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </a>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 border border-white/20 text-white/80 rounded-md px-6 py-3 text-sm font-medium hover:bg-white/10 transition-colors"
            >
              See how it works
            </a>
          </div>
        </div>
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none">
        <span className="text-white/25 text-xs tracking-widest uppercase">Scroll</span>
        <div className="w-px h-8 bg-gradient-to-b from-white/20 to-transparent" />
      </div>
    </section>
  )
}
