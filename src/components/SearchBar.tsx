'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

type Product = {
  id: string
  title: string
  slug: string
  price: number | null
  image: string | null
}
type Named = { id: string; name: string; slug: string }
type Result = { products: Product[]; categories: Named[]; brands: Named[] }
const EMPTY: Result = { products: [], categories: [], brands: [] }

export function SearchBar() {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false) // пошук відкритий (телефон)
  const [showList, setShowList] = useState(false)
  const [q, setQ] = useState('')
  const [res, setRes] = useState<Result>(EMPTY)
  const [loading, setLoading] = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)

  const value = q.trim()
  const hrefs = [
    ...res.products.map((p) => `/products/${p.slug}`),
    ...res.categories.map((c) => `/catalog?category=${c.slug}`),
    ...res.brands.map((b) => `/catalog?brand=${b.slug}`),
  ]
  const catStart = res.products.length
  const brandStart = res.products.length + res.categories.length
  const allHref = `/catalog?search=${encodeURIComponent(value)}` // <- назва параметра

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  // запит із затримкою
  useEffect(() => {
    if (value.length < 2) {
      setRes(EMPTY)
      setLoading(false)
      return
    }
    setLoading(true)
    const ctrl = new AbortController()
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(value)}`, { signal: ctrl.signal })
        setRes(await r.json())
        setActiveIdx(-1)
      } catch {
        /* запит скасовано */
      } finally {
        if (!ctrl.signal.aborted) setLoading(false)
      }
    }, 250)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [value])

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!formRef.current?.contains(e.target as Node)) setShowList(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [])

  const done = () => {
    setShowList(false)
    setOpen(false)
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!value) return
    done()
    router.push(activeIdx >= 0 ? hrefs[activeIdx] : allHref)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (showList) setShowList(false)
      else setOpen(false)
    } else if (e.key === 'ArrowDown' && hrefs.length) {
      e.preventDefault()
      setShowList(true)
      setActiveIdx((i) => (i + 1) % hrefs.length)
    } else if (e.key === 'ArrowUp' && hrefs.length) {
      e.preventDefault()
      setActiveIdx((i) => (i <= 0 ? hrefs.length - 1 : i - 1))
    }
  }

  const cls = (idx: number) =>
    idx === activeIdx ? 'search__item search__item--active' : 'search__item'
  const hasResults = hrefs.length > 0

  return (
    <form
      ref={formRef}
      className={open ? 'search search--open' : 'search'}
      role="search"
      onSubmit={onSubmit}
    >
      <button
        type="button"
        className="icon-btn search__toggle"
        aria-label="Пошук"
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
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5" />
        </svg>
      </button>

      <div className="search__box">
        <svg
          className="search__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          className="search__input"
          placeholder="Пошук товарів"
          aria-label="Пошук товарів"
          autoComplete="off"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setShowList(true)
          }}
          onFocus={() => setShowList(true)}
          onKeyDown={onKeyDown}
        />
        <button
          type="button"
          className="icon-btn search__close"
          aria-label="Закрити пошук"
          onClick={done}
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

        {showList && value.length >= 2 && (
          <div className="search__list">
            {res.products.length > 0 && (
              <>
                <div className="search__section">Товари</div>
                {res.products.map((p, i) => (
                  <Link key={p.id} href={`/products/${p.slug}`} className={cls(i)} onClick={done}>
                    {p.image ? (
                      <img className="search__thumb" src={p.image} alt="" loading="lazy" />
                    ) : (
                      <span className="search__thumb" />
                    )}
                    <span className="search__name">{p.title}</span>
                    {p.price !== null && (
                      <span className="search__price">{p.price.toLocaleString('uk-UA')} грн</span>
                    )}
                  </Link>
                ))}
              </>
            )}

            {res.categories.length > 0 && (
              <>
                <div className="search__section">Категорії</div>
                {res.categories.map((c, i) => (
                  <Link
                    key={c.id}
                    href={`/catalog?category=${c.slug}`}
                    className={cls(catStart + i)}
                    onClick={done}
                  >
                    <span className="search__name">{c.name}</span>
                  </Link>
                ))}
              </>
            )}

            {res.brands.length > 0 && (
              <>
                <div className="search__section">Бренди</div>
                {res.brands.map((b, i) => (
                  <Link
                    key={b.id}
                    href={`/catalog?brand=${b.slug}`}
                    className={cls(brandStart + i)}
                    onClick={done}
                  >
                    <span className="search__name">{b.name}</span>
                  </Link>
                ))}
              </>
            )}

            {!hasResults && !loading && <div className="search__empty">Нічого не знайдено</div>}
            {!hasResults && loading && <div className="search__empty">Шукаю…</div>}

            {hasResults && (
              <Link href={allHref} className="search__all" onClick={done}>
                Усі результати для «{value}»
              </Link>
            )}
          </div>
        )}
      </div>
    </form>
  )
}
