'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function MarketingNav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white border-b border-black/10 shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <svg width="28" height="28" viewBox="0 0 48 48" fill="none">
            <path d="M24 4L42 14.5V33.5L24 44L6 33.5V14.5L24 4Z" fill={scrolled ? '#1a2e44' : 'white'} />
            <circle cx="24" cy="24" r="5" fill={scrolled ? 'white' : '#1a2e44'} opacity="0.9" />
          </svg>
          <span className={`font-medium text-base tracking-tight transition-colors ${scrolled ? 'text-navy' : 'text-white'}`}>
            AerioView
          </span>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          <a
            href="#contact"
            className={`text-sm font-medium transition-colors hidden sm:block ${
              scrolled ? 'text-gray-500 hover:text-navy' : 'text-white/70 hover:text-white'
            }`}
          >
            Get in touch
          </a>
          <Link
            href="/login"
            className={`text-sm font-medium rounded-md px-4 py-2 transition-colors ${
              scrolled
                ? 'bg-navy text-white hover:bg-navy-light'
                : 'bg-white/15 text-white border border-white/20 hover:bg-white/25'
            }`}
          >
            Client login
          </Link>
        </div>
      </div>
    </nav>
  )
}
