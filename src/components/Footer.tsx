import Link from 'next/link'
import Image from 'next/image'
import { getPayloadClient } from '@/lib/payload'

const NETWORKS: Record<string, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  telegram: 'Telegram',
  facebook: 'Facebook',
  youtube: 'YouTube',
}

export async function Footer() {
  const payload = await getPayloadClient()
  const s = await payload.findGlobal({ slug: 'site-settings', depth: 1 })
  const name = s.siteName || 'Магазин'
  const logo = typeof s.logo === 'object' && s.logo ? s.logo : null

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand-col">
          <Link href="/" className="footer__logo" aria-label={name}>
            {logo?.url ? (
              <Image
                src={logo.url}
                alt={name}
                width={logo.width ?? 120}
                height={logo.height ?? 40}
              />
            ) : (
              <span className="footer__brand">{name}</span>
            )}
          </Link>
        </div>

        <div>
          <h3 className="footer__title">Інформація</h3>
          <ul className="footer__list">
            <li>
              <Link href="/about">Про нас</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="footer__title">Контакти</h3>
          <ul className="footer__list">
            {s.phone && (
              <li>
                <a href={`tel:${s.phone.replace(/[^+\d]/g, '')}`}>{s.phone}</a>
              </li>
            )}
            {s.email && (
              <li>
                <a href={`mailto:${s.email}`}>{s.email}</a>
              </li>
            )}
          </ul>
        </div>

        {!!s.socials?.length && (
          <div className="footer__socials">
            <h3 className="footer__title">Ми в соцмережах</h3>
            <ul className="footer__list">
              {s.socials.map((item, i) => (
                <li key={i}>
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    {NETWORKS[item.network] ?? item.network}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="container footer__copy">
        © {new Date().getFullYear()} {name}
      </div>
    </footer>
  )
}
