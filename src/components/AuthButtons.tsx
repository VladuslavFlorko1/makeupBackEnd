'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'

type Mode = 'login' | 'register'

export function AuthButtons() {
  const router = useRouter()
  const [mode, setMode] = useState<Mode | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!mode) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMode(null)
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [mode])

  const open = (m: Mode) => {
    setError('')
    setMode(m)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSending(true)
    const json = { 'Content-Type': 'application/json' }
    try {
      if (mode === 'register') {
        const res = await fetch('/api/customers', {
          method: 'POST',
          headers: json,
          body: JSON.stringify({ name, phone, email, password }),
        })
        if (!res.ok) {
          setError('Не вдалося зареєструватися. Можливо, цей email уже використовується.')
          setSending(false)
          return
        }
      }

      const login = await fetch('/api/customers/login', {
        method: 'POST',
        headers: json,
        body: JSON.stringify({ email, password }),
      })
      if (!login.ok) {
        setError(
          mode === 'login'
            ? 'Невірний email або пароль'
            : 'Акаунт створено, але увійти не вдалося. Спробуйте увійти.',
        )
        setSending(false)
        return
      }

      setPassword('')
      setMode(null)
      router.refresh()
    } catch {
      setError('Немає зв’язку із сервером, спробуйте ще раз')
    }
    setSending(false)
  }

  return (
    <>
      <div className="account__actions">
        <button type="button" className="btn btn--primary" onClick={() => open('login')}>
          Увійти
        </button>
        <button type="button" className="btn btn--outline" onClick={() => open('register')}>
          Зареєструватися
        </button>
      </div>

      {mode &&
        createPortal(
          <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && setMode(null)}>
            <div
              className="modal__box"
              role="dialog"
              aria-modal="true"
              aria-label={mode === 'login' ? 'Вхід' : 'Реєстрація'}
            >
              <button
                type="button"
                className="modal__close"
                aria-label="Закрити"
                onClick={() => setMode(null)}
              >
                ×
              </button>

              <form className="auth-form" onSubmit={submit}>
                <h2 className="auth-form__title">{mode === 'login' ? 'Вхід' : 'Реєстрація'}</h2>

                {mode === 'register' && (
                  <>
                    <input
                      className="field"
                      placeholder="Ім’я"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      minLength={2}
                      autoComplete="name"
                    />
                    <input
                      className="field"
                      type="tel"
                      placeholder="Телефон"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      autoComplete="tel"
                    />
                  </>
                )}

                <input
                  className="field"
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
                <input
                  className="field"
                  type="password"
                  placeholder="Пароль"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={mode === 'register' ? 8 : undefined}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                />
                {mode === 'register' && <p className="hint">Пароль мінімум 8 символів.</p>}

                {error && <p className="review-form__err">{error}</p>}

                <button type="submit" className="btn btn--primary" disabled={sending}>
                  {sending ? 'Зачекайте…' : mode === 'login' ? 'Увійти' : 'Створити акаунт'}
                </button>

                <p className="auth-form__switch">
                  {mode === 'login' ? (
                    <>
                      Немає акаунта?{' '}
                      <button type="button" onClick={() => open('register')}>
                        Зареєструватися
                      </button>
                    </>
                  ) : (
                    <>
                      Вже є акаунт?{' '}
                      <button type="button" onClick={() => open('login')}>
                        Увійти
                      </button>
                    </>
                  )}
                </p>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
