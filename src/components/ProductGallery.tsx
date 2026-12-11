'use client'

import { useState } from 'react'

export function ProductGallery({
  images,
  title,
}: {
  images: { url: string; alt: string }[]
  title: string
}) {
  const [active, setActive] = useState(0)

  if (!images.length) {
    return <div className="pgallery__main pgallery__main--empty">Фото немає</div>
  }

  const current = images[Math.min(active, images.length - 1)]

  return (
    <div className="pgallery">
      <div className="pgallery__main">
        <img src={current.url} alt={current.alt || title} />
      </div>
      {images.length > 1 && (
        <div className="pgallery__thumbs">
          {images.map((img, i) => (
            <button
              key={`${img.url}-${i}`}
              type="button"
              className={
                i === active ? 'pgallery__thumb pgallery__thumb--active' : 'pgallery__thumb'
              }
              onClick={() => setActive(i)}
              aria-label={`Фото ${i + 1}`}
            >
              <img src={img.url} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
