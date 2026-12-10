'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createPortal } from 'react-dom'
import type { MenuCategory } from '@/lib/menu'

const TOP_LIMIT = 10
const Chevron = ({ dir = 'right' }: { dir?: 'left' | 'right' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={dir === 'right' ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} />
  </svg>
)

export function MobileMenu({
  loginHref,
  categories,
}: {
  loginHref: string
  categories: MenuCategory[]
}) {
  const [open, setOpen] = useState(false)
  const [stack, setStack] = useState<MenuCategory[]>([])
  const current = stack.length ? stack[stack.length - 1] : null

  const close = () => {
    setOpen(false)
    setStack([])
  }

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setStack([])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const hasMore = (c: MenuCategory) => c.children.length > 0 || c.brands.length > 0

  const renderCategory = (c: MenuCategory) =>
    hasMore(c) ? (
      <li key={c.id}>
        <button type="button" className="drawer__item" onClick={() => setStack((s) => [...s, c])}>
          {c.name}
          <Chevron />
        </button>
      </li>
    ) : (
      <li key={c.id}>
        <Link href={`/catalog?category=${c.slug}`} className="drawer__item" onClick={close}>
          {c.name}
        </Link>
      </li>
    )

  return (
    <>
      <button
        type="button"
        className="icon-btn burger"
        aria-label="Відкрити меню"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      {open &&
        createPortal(
          <div className="drawer" role="dialog" aria-modal="true" aria-label="Меню">
            <div className="drawer__backdrop" onClick={close} />
            <nav className="drawer__panel">
              <div className="drawer__head">
                {current ? (
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Назад"
                    onClick={() => setStack((s) => s.slice(0, -1))}
                  >
                    <Chevron dir="left" />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Закрити меню"
                    onClick={close}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                )}
                <div className="drawer__title">{current ? current.name : 'Меню'}</div>
                <span />
              </div>

              <div className="drawer__body">
                {!current ? (
                  <>
                    <ul className="drawer__list">
                      {categories.slice(0, TOP_LIMIT).map(renderCategory)}
                    </ul>
                    <div className="drawer__divider" />
                    <ul className="drawer__list">
                      <li>
                        <Link
                          href="/catalog"
                          className="drawer__item drawer__item--accent"
                          onClick={close}
                        >
                          Всі категорії
                        </Link>
                      </li>
                    </ul>
                  </>
                ) : (
                  <>
                    <ul className="drawer__list">
                      <li>
                        <Link
                          href={`/catalog?category=${current.slug}`}
                          className="drawer__item drawer__item--accent"
                          onClick={close}
                        >
                          Усі товари
                        </Link>
                      </li>
                      {current.children.map(renderCategory)}
                    </ul>

                    {current.brands.length > 0 && (
                      <>
                        <div className="drawer__section">Бренди</div>
                        <ul className="drawer__list">
                          {current.brands.map((b) => (
                            <li key={b.id}>
                              <Link
                                href={`/catalog?category=${current.slug}&brand=${b.slug}`}
                                className="drawer__item"
                                onClick={close}
                              >
                                {b.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </>
                )}
              </div>

              {!current && (
                <div className="drawer__foot">
                  <Link href="/about" className="drawer__item" onClick={close}>
                    Про нас
                  </Link>
                  <Link
                    href={loginHref}
                    className="drawer__item drawer__item--muted"
                    onClick={close}
                  >
                    Вхід для адміністратора
                  </Link>
                </div>
              )}
            </nav>
          </div>,
          document.body,
        )}
    </>
  )
}
