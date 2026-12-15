'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'

export type BannerItem = {
  id: string
  title: string
  link?: string | null
  desktop: string
  mobile?: string | null
  alt: string
}

const INTERVAL = 5_000 

export function BannerSlider({ items }: { items: BannerItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hidden, setHidden] = useState(false) // вкладка у фоні
  const [reduce, setReduce] = useState(false) // користувач вимкнув анімації

  useEffect(() => {
    setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const onVis = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const goTo = useCallback(
    (i: number) => {
      const el = trackRef.current
      if (!el) return
      el.scrollTo({ left: i * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' })
    },
    [reduce],
  )

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const onScroll = () => {
      const i = Math.round(el.scrollLeft / el.clientWidth)
      setActive(Math.max(0, Math.min(items.length - 1, i)))
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [items.length])

  useEffect(() => {
    if (items.length < 2 || paused || hidden || reduce) return
    const t = setTimeout(() => goTo((active + 1) % items.length), INTERVAL)
    return () => clearTimeout(t)
  }, [active, paused, hidden, reduce, items.length, goTo])

  return (
    <section
      className="banners"
      aria-label="Акції"
      aria-roledescription="карусель"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onTouchCancel={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="banners__track" ref={trackRef}>
        {items.map((b, i) => {
          const picture = (
            <picture>
              {b.mobile && <source media="(max-width: 767px)" srcSet={b.mobile} />}
              <img
                src={b.desktop}
                alt={b.alt}
                loading={i === 0 ? 'eager' : 'lazy'}
                draggable={false}
              />
            </picture>
          )

          return b.link ? (
            <Link key={b.id} href={b.link} className="banner" aria-label={b.title}>
              {picture}
            </Link>
          ) : (
            <div key={b.id} className="banner">
              {picture}
            </div>
          )
        })}
      </div>

      {items.length > 1 && (
        <div className="banners__dots" role="group" aria-label="Вибір банера">
          {items.map((b, i) => (
            <button
              key={b.id}
              type="button"
              className={i === active ? 'banners__dot banners__dot--active' : 'banners__dot'}
              aria-label={`Банер ${i + 1} з ${items.length}`}
              aria-current={i === active}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}
    </section>
  )
}
