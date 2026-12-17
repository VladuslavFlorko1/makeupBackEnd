import Link from 'next/link'
import './(frontend)/globals.css'

export const metadata = { title: 'Сторінку не знайдено' }

export default function GlobalNotFound() {
  return (
    <html lang="uk">
      <body>
        <div className="state container" style={{ minHeight: '100vh' }}>
          <svg className="nf__drop" viewBox="0 0 64 80" aria-hidden="true">
            <path d="M32 4 C24 20 8 36 8 52 a24 24 0 0 0 48 0 C56 36 40 20 32 4 Z" />
            <path
              d="M20 50 C20 44 23 39 27 35"
              fill="none"
              stroke="#fff"
              strokeOpacity="0.6"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>

          <div className="nf__code">404</div>
          <h1 className="nf__title">Сторінку не знайдено</h1>
          <p className="nf__text">
            Схоже, цієї сторінки не існує або товар уже прибрали. Перевірте адресу або поверніться
            до покупок.
          </p>

          <div className="nf__actions">
            <Link href="/" className="btn btn--primary">
              На головну
            </Link>
            <Link href="/catalog" className="btn btn--outline">
              До каталогу
            </Link>
          </div>
        </div>
      </body>
    </html>
  )
}
