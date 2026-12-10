'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

type Item = { id: string; name: string; href: string }

export function BrandPicker({
  items,
  allHref,
  activeId,
  activeName,
}: {
  items: Item[]
  allHref: string
  activeId?: string
  activeName?: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="cat-picker" ref={ref}>
      <button
        type="button"
        className="cat-picker__btn"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{activeName ?? 'Бренди'}</span>
        <svg
          width={22}
          height={22}
          className={open ? 'cat-picker__chev cat-picker__chev--open' : 'cat-picker__chev'}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="cat-picker__panel">
          <ul className="cat-list">
            <li>
              <Link
                href={allHref}
                className={`cat-link cat-link--root${!activeId ? ' cat-link--active' : ''}`}
                style={{ paddingLeft: 16 }}
                onClick={() => setOpen(false)}
              >
                Усі бренди
              </Link>
            </li>
            {items.map((b) => (
              <li key={b.id}>
                <Link
                  href={b.href}
                  className={`cat-link${b.id === activeId ? ' cat-link--active' : ''}`}
                  style={{ paddingLeft: 16 }}
                  onClick={() => setOpen(false)}
                >
                  {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
