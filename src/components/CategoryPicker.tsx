'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import type { MenuCategory } from '@/lib/menu'

export function CategoryPicker({
  tree,
  activeSlug,
  activeName,
}: {
  tree: MenuCategory[]
  activeSlug?: string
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

  const renderNode = (c: MenuCategory, depth = 0) => (
    <li key={c.id}>
      <Link
        href={`/catalog?category=${c.slug}`}
        className={`cat-link${depth === 0 ? ' cat-link--root' : ''}${c.slug === activeSlug ? ' cat-link--active' : ''}`}
        style={{ paddingLeft: 16 + depth * 16 }}
        onClick={() => setOpen(false)}
      >
        {c.name}
      </Link>
      {c.children.length > 0 && (
        <ul className="cat-list">{c.children.map((ch) => renderNode(ch, depth + 1))}</ul>
      )}
    </li>
  )

  return (
    <div className="cat-picker" ref={ref}>
      <button
        type="button"
        className="cat-picker__btn"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
          <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
        </svg>
        <span>{activeName ?? 'Усі категорії'}</span>
        <svg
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
                href="/catalog"
                className={`cat-link cat-link--root${!activeSlug ? ' cat-link--active' : ''}`}
                style={{ paddingLeft: 16 }}
                onClick={() => setOpen(false)}
              >
                Усі товари
              </Link>
            </li>
            {tree.map((c) => renderNode(c))}
          </ul>
        </div>
      )}
    </div>
  )
}
