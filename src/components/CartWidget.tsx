'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { createPortal } from 'react-dom'
import {
  cartCount,
  cartTotal,
  closeCart,
  openCart,
  removeFromCart,
  setQuantity,
  useCart,
  useCartOpen,
} from '@/lib/cart'

const fmt = (n: number) => `${n.toLocaleString('uk-UA')} грн`

export function CartWidget() {
  const items = useCart()
  const open = useCartOpen()
  const count = cartCount(items)

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeCart()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        className="icon-btn cart-btn"
        aria-label={`Кошик, товарів: ${count}`}
        onClick={openCart}
      >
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
        {count > 0 && <span className="cart-btn__badge">{count > 99 ? '99+' : count}</span>}
      </button>

      {open &&
        createPortal(
          <div className="cartd" role="dialog" aria-modal="true" aria-label="Кошик">
            <div className="cartd__backdrop" onClick={closeCart} />
            <div className="cartd__panel">
              <div className="cartd__head">
                <h2 className="cartd__title">Кошик</h2>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Закрити кошик"
                  onClick={closeCart}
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
              </div>

              {items.length === 0 ? (
                <div className="cartd__empty">
                  <p>Кошик порожній</p>
                  <Link href="/catalog" className="btn btn--outline" onClick={closeCart}>
                    До каталогу
                  </Link>
                </div>
              ) : (
                <>
                  <ul className="cartd__list">
                    {items.map((i) => (
                      <li key={i.sku} className="citem">
                        <Link
                          href={`/products/${i.slug}`}
                          className="citem__img"
                          onClick={closeCart}
                        >
                          {i.image && <img src={i.image} alt="" />}
                        </Link>
                        <div className="citem__body">
                          <Link
                            href={`/products/${i.slug}`}
                            className="citem__title"
                            onClick={closeCart}
                          >
                            {i.title}
                          </Link>
                          {i.variantLabel && <div className="citem__var">{i.variantLabel}</div>}
                          <div className="citem__row">
                            <div className="qty qty--sm">
                              <button
                                type="button"
                                aria-label="Менше"
                                disabled={i.quantity <= 1}
                                onClick={() => setQuantity(i.sku, i.quantity - 1)}
                              >
                                −
                              </button>
                              <span>{i.quantity}</span>
                              <button
                                type="button"
                                aria-label="Більше"
                                onClick={() => setQuantity(i.sku, i.quantity + 1)}
                              >
                                +
                              </button>
                            </div>
                            <div className="citem__price">{fmt(i.price * i.quantity)}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="citem__rm"
                          aria-label="Видалити"
                          onClick={() => removeFromCart(i.sku)}
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="cartd__foot">
                    <div className="cartd__total">
                      <span>Разом</span>
                      <strong>{fmt(cartTotal(items))}</strong>
                    </div>
                    <p className="notice">
                      Залиште замовлення, менеджер вам зателефонує для підтвердження.
                    </p>
                    <Link
                      href="/checkout"
                      className="btn btn--primary cartd__cta"
                      onClick={closeCart}
                    >
                      Оформити замовлення
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
