'use client'

import { useEffect, useState } from 'react'

type Option = { ref: string; name: string }

export function NovaPoshtaFields({
  onChange,
}: {
  onChange: (v: { city: string; warehouse: string }) => void
}) {
  const [cityQ, setCityQ] = useState('')
  const [cityRef, setCityRef] = useState('')
  const [cities, setCities] = useState<Option[]>([])
  const [cityOpen, setCityOpen] = useState(false)

  const [whQ, setWhQ] = useState('')
  const [whPicked, setWhPicked] = useState(false)
  const [whs, setWhs] = useState<Option[]>([])
  const [whOpen, setWhOpen] = useState(false)

  useEffect(() => {
    const q = cityQ.trim()
    if (cityRef || q.length < 2) {
      setCities([])
      return
    }
    const ctrl = new AbortController()
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/np/cities?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        const data = await r.json()
        setCities(Array.isArray(data) ? data : [])
      } catch {
        /* запит скасовано */
      }
    }, 250)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [cityQ, cityRef])

  useEffect(() => {
    if (!cityRef || whPicked || !whOpen) return
    const ctrl = new AbortController()
    const t = setTimeout(async () => {
      try {
        const r = await fetch(
          `/api/np/warehouses?city=${encodeURIComponent(cityRef)}&q=${encodeURIComponent(whQ.trim())}`,
          { signal: ctrl.signal },
        )
        const data = await r.json()
        setWhs(Array.isArray(data) ? data : [])
      } catch {
      }
    }, 250)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [cityRef, whQ, whPicked, whOpen])

  const onCityInput = (value: string) => {
    setCityQ(value)
    setCityOpen(true)
    setCityRef('')
    setWhQ('')
    setWhPicked(false)
    setWhs([])
    onChange({ city: '', warehouse: '' })
  }

  const pickCity = (c: Option) => {
    setCityQ(c.name)
    setCityRef(c.ref)
    setCityOpen(false)
    setWhQ('')
    setWhPicked(false)
    onChange({ city: c.name, warehouse: '' })
  }

  const onWhInput = (value: string) => {
    setWhQ(value)
    setWhOpen(true)
    setWhPicked(false)
    onChange({ city: cityQ, warehouse: '' })
  }

  const pickWh = (w: Option) => {
    setWhQ(w.name)
    setWhPicked(true)
    setWhOpen(false)
    onChange({ city: cityQ, warehouse: w.name })
  }

  return (
    <>
      <div className="ac">
        <input
          className="field"
          placeholder="Місто"
          autoComplete="off"
          value={cityQ}
          onChange={(e) => onCityInput(e.target.value)}
          onFocus={() => setCityOpen(true)}
          onBlur={() => setCityOpen(false)}
        />
        {cityOpen && !cityRef && cityQ.trim().length >= 2 && (
          <ul className="ac__list" onMouseDown={(e) => e.preventDefault()}>
            {cities.length === 0 && <li className="ac__empty">Нічого не знайдено</li>}
            {cities.map((c) => (
              <li key={c.ref}>
                <button type="button" className="ac__item" onClick={() => pickCity(c)}>
                  {c.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="ac">
        <input
          className="field"
          placeholder={cityRef ? 'Відділення (номер або вулиця)' : 'Спочатку оберіть місто'}
          autoComplete="off"
          disabled={!cityRef}
          value={whQ}
          onChange={(e) => onWhInput(e.target.value)}
          onFocus={() => setWhOpen(true)}
          onBlur={() => setWhOpen(false)}
        />
        {whOpen && cityRef && !whPicked && (
          <ul className="ac__list" onMouseDown={(e) => e.preventDefault()}>
            {whs.length === 0 && <li className="ac__empty">Нічого не знайдено</li>}
            {whs.map((w) => (
              <li key={w.ref}>
                <button type="button" className="ac__item" onClick={() => pickWh(w)}>
                  {w.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
