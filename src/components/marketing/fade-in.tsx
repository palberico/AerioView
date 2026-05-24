'use client'

import { useEffect, useRef, useState } from 'react'

interface Props {
  children: React.ReactNode
  className?: string
  delay?: number  // ms
  direction?: 'up' | 'left' | 'right'
}

export default function FadeIn({ children, className = '', delay = 0, direction = 'up' }: Props) {
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setVisible(true), delay)
          observer.disconnect()
        }
      },
      { threshold: 0.12 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [delay])

  const initial =
    direction === 'up' ? 'translate-y-8' :
    direction === 'left' ? '-translate-x-8' :
    'translate-x-8'

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-x-0 translate-y-0' : `opacity-0 ${initial}`
      } ${className}`}
    >
      {children}
    </div>
  )
}
