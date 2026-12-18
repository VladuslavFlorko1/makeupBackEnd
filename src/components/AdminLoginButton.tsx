'use client'

import { useState } from 'react'

export function AdminLoginButton() {
  const [busy, setBusy] = useState(false)

  const go = async () => {
    setBusy(true)
    try {
      await fetch('/api/customers/logout', { method: 'POST' })
    } catch {
    }
    window.location.href = '/admin'
  }

  return (
    <button type="button" className="btn btn--outline" onClick={go} disabled={busy}>
      Вхід для адміністратора
    </button>
  )
}
