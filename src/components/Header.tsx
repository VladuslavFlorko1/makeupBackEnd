import Link from 'next/link'
import Image from 'next/image'
import { getPayloadClient } from '@/lib/payload'
import { MobileMenu } from './MobileMenu'
import { getMenu } from '@/lib/menu'

const LOGIN_HREF = '/admin'
const menu = await getMenu()

export async function Header() {
  const payload = await getPayloadClient()
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 1 })
  const logo = typeof settings.logo === 'object' && settings.logo ? settings.logo : null
  const name = settings.siteName || 'Магазин'

  return (
    <header className="header">
      <div className="container header__row">
        <div className="header__side">
          <MobileMenu loginHref={LOGIN_HREF} categories={menu} />
          {/* пошук підключимо окремим кроком */}
          <button type="button" className="icon-btn" aria-label="Пошук">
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
          <Link href="/about" className="header__link only-desktop">
            Про нас
          </Link>
        </div>

        <Link href="/" className="header__logo" aria-label={name}>
          {logo?.url ? (
            <Image
              src={logo.url}
              alt={name}
              width={logo.width ?? 120}
              height={logo.height ?? 40}
              priority
            />
          ) : (
            name
          )}
        </Link>

        <div className="header__side header__side--right">
          <Link href={LOGIN_HREF} className="icon-btn only-desktop" aria-label="Вхід">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
          </Link>
          {/* кошик-вікно підключимо окремим кроком */}
          <button type="button" className="icon-btn" aria-label="Кошик">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 7h12l1 13H5L6 7z" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}
