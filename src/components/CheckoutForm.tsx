'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { cartTotal, clearCart, useCart } from '@/lib/cart'
import { NovaPoshtaFields } from './NovaPoshtaFields'

const fmt = (n: number) => `${n.toLocaleString('uk-UA')} грн`

type Delivery = 'pickup' | 'nova-poshta' | 'courier'
type Payment = 'card' | 'cod'

export function CheckoutForm() {
  const items = useCart()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [delivery, setDelivery] = useState<Delivery>('pickup')
  const [city, setCity] = useState('')
  const [address, setAddress] = useState('')
  const [comment, setComment] = useState('')
  const [payment, setPayment] = useState<Payment>('card')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<{ orderNumber: string; total: number; payment: Payment } | null>(
    null,
  )

  if (!mounted) return null

  if (done) {
    return (
      <div className="done">
        <h1 className="page-title">Дякуємо за замовлення!</h1>
        <p>
          Номер замовлення: <strong>{done.orderNumber}</strong>
        </p>
        <p>
          Сума: <strong>{fmt(done.total)}</strong>
        </p>
        <p className="notice">
          Менеджер зателефонує вам найближчим часом для підтвердження замовлення.
        </p>
        {done.payment === 'card' && (
          <p className="notice">
            Реквізити для оплати на карту менеджер надішле після підтвердження.
          </p>
        )}
        <Link href="/" className="btn btn--outline">
          На головну
        </Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="done">
        <h1 className="page-title">Оформлення замовлення</h1>
        <p className="empty">Кошик порожній.</p>
        <Link href="/catalog" className="btn btn--outline">
          До каталогу
        </Link>
      </div>
    )
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (delivery === 'nova-poshta' && (!city || !address)) {
      setError('Оберіть місто та відділення зі списку')
      return
    }
    if (delivery === 'courier' && address.trim().length < 5) {
      setError('Вкажіть адресу доставки')
      return
    }
    setSending(true)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: { name, phone, email },
          delivery: { method: delivery, city, address, comment },
          payment: { method: payment },
          items: items.map((i) => ({ sku: i.sku, quantity: i.quantity })),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        setError(data.message || 'Не вдалося оформити замовлення, спробуйте ще раз')
        setSending(false)
        return
      }
      clearCart()
      setDone({ orderNumber: data.orderNumber, total: data.total, payment })
    } catch {
      setError('Немає зв’язку із сервером, спробуйте ще раз')
    }
    setSending(false)
  }

  return (
    <div className="checkout">
      <form className="checkout__form" onSubmit={submit}>
        <h1 className="page-title">Оформлення замовлення</h1>
        <p className="notice">Залиште замовлення, менеджер вам зателефонує для підтвердження.</p>

        <h2 className="checkout__h">Ваші дані</h2>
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
        <input
          className="field"
          type="email"
          placeholder="Email (необов’язково)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />

        <h2 className="checkout__h">Доставка</h2>
        <div className="opts">
          {(
            [
              ['nova-poshta', 'Нова Пошта'],
              ['courier', 'Доставка додому'],
              ['pickup', 'Самовивіз'],
            ] as [Delivery, string][]
          ).map(([v, label]) => (
            <label key={v} className={delivery === v ? 'opt opt--on' : 'opt'}>
              <input
                type="radio"
                name="delivery"
                checked={delivery === v}
                onChange={() => {
                  setDelivery(v)
                  setCity('')
                  setAddress('')
                }}
              />
              {label}
            </label>
          ))}
        </div>
        {delivery === 'nova-poshta' && (
          <NovaPoshtaFields
            onChange={(v) => {
              setCity(v.city)
              setAddress(v.warehouse)
            }}
          />
        )}
        {delivery === 'courier' && (
          <input
            className="field"
            placeholder="Адреса (місто, вулиця, будинок, квартира)"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            autoComplete="street-address"
            required
          />
        )}

        <h2 className="checkout__h">Оплата</h2>
        <div className="opts">
          <label className={payment === 'card' ? 'opt opt--on' : 'opt'}>
            <input
              type="radio"
              name="payment"
              checked={payment === 'card'}
              onChange={() => setPayment('card')}
            />
            Оплата на карту
          </label>
          <label className={payment === 'cod' ? 'opt opt--on' : 'opt'}>
            <input
              type="radio"
              name="payment"
              checked={payment === 'cod'}
              onChange={() => setPayment('cod')}
            />
            При отриманні
          </label>
        </div>
        {payment === 'card' && (
          <p className="hint">
            Реквізити для оплати менеджер надішле після підтвердження замовлення.
          </p>
        )}

        <textarea
          className="field"
          placeholder="Коментар до замовлення"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          maxLength={1000}
        />

        {error && <p className="review-form__err">{error}</p>}

        <button type="submit" className="btn btn--primary checkout__submit" disabled={sending}>
          {sending ? 'Надсилаємо…' : 'Підтвердити замовлення'}
        </button>
      </form>

      <aside className="checkout__sum">
        <h2 className="checkout__h">Ваше замовлення</h2>
        <ul className="sum__list">
          {items.map((i) => (
            <li key={i.sku}>
              <span>
                {i.title}
                {i.variantLabel ? ` (${i.variantLabel})` : ''} × {i.quantity}
              </span>
              <span>{fmt(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="cartd__total">
          <span>Разом</span>
          <strong>{fmt(cartTotal(items))}</strong>
        </div>
      </aside>
    </div>
  )
}
