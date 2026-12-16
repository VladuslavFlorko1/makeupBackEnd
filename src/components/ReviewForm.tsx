'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function ReviewForm({
  productId,
  title = 'Залишити відгук',
  onSuccess,
}: {
  productId?: string
  title?: string
  onSuccess?: () => void
}) {
  const router = useRouter()
  const [author, setAuthor] = useState('')
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [website, setWebsite] = useState('') // honeypot, людина його не бачить
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setState('sending')
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author,
          rating,
          text,
          website,
          ...(productId ? { productId } : {}),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || data.ok === false) {
        setError(data.message || 'Не вдалося надіслати відгук')
        setState('idle')
        return
      }
      setText('')
      setState('done')
      router.refresh()
      if (onSuccess) setTimeout(onSuccess, 1500)
    } catch {
      setError('Немає зв’язку із сервером, спробуйте ще раз')
      setState('idle')
    }
  }

  if (state === 'done') {
    return <p className="review-form__ok">Дякуємо за відгук!</p>
  }

  return (
    <form className="review-form" onSubmit={submit}>
      <h3 className="review-form__title">{title}</h3>

      <div className="rate" role="group" aria-label="Оцінка">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className={n <= rating ? 'rate__star rate__star--on' : 'rate__star'}
            aria-label={`Оцінка ${n}`}
            aria-pressed={n === rating}
            onClick={() => setRating(n)}
          >
            ★
          </button>
        ))}
      </div>

      <input
        className="field"
        placeholder="Ваше ім’я"
        value={author}
        onChange={(e) => setAuthor(e.target.value)}
        required
        minLength={2}
        maxLength={60}
      />
      <textarea
        className="field"
        placeholder="Ваш відгук"
        value={text}
        onChange={(e) => setText(e.target.value)}
        required
        minLength={5}
        maxLength={2000}
        rows={4}
      />
      <input
        className="hp"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
      />

      {error && <p className="review-form__err">{error}</p>}

      <button type="submit" className="btn btn--primary" disabled={state === 'sending'}>
        {state === 'sending' ? 'Надсилаємо…' : 'Надіслати відгук'}
      </button>
    </form>
  )
}
