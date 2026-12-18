'use client'

import { useRouter } from 'next/navigation'

export function LogoutButton() {
  const router = useRouter()

  const logout = async () => {
    await fetch('/api/customers/logout', { method: 'POST' })
    router.refresh()
  }

  return (
    <button type="button" className="btn btn--outline" onClick={logout}>
      Вийти
    </button>
  )
}
