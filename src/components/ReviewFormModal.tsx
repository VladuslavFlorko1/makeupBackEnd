'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ReviewForm } from './ReviewForm'

export function ReviewFormModal({
  productId,
  title,
  label = 'Залишити відгук',
}: {
  productId?: string
  title?: string
  label?: string
}) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open])

  return (
    <>
      <button type="button" className="btn btn--outline" onClick={() => setOpen(true)}>
        {label}
      </button>

      {open &&
        createPortal(
          <div
            className="modal"
            onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
          >
            <div className="modal__box" role="dialog" aria-modal="true" aria-label={title ?? label}>
              <button
                type="button"
                className="modal__close"
                aria-label="Закрити"
                onClick={() => setOpen(false)}
              >
                ×
              </button>
              <ReviewForm productId={productId} title={title} onSuccess={() => setOpen(false)} />
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
