import type { Metadata } from 'next'
import Link from 'next/link'
import { headers as getHeaders } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'
import type { Customer } from '@/payload-types'
import { AuthButtons } from '@/components/AuthButtons'
import { LogoutButton } from '@/components/LogoutButton'
import { AdminLoginButton } from '@/components/AdminLoginButton'

export const metadata: Metadata = { title: 'Кабінет' }

export default async function AccountPage() {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await getHeaders() })

  const customer = user?.collection === 'customers' ? (user as unknown as Customer) : null
  const isAdminUser = user?.collection === 'users'
    let canSeeAdminLink = false
    if (customer?.email) {
      const admins = await payload.find({
        collection: 'users',
        where: { email: { equals: customer.email } },
        limit: 1,
        depth: 0,
      })
      canSeeAdminLink = admins.totalDocs > 0
    }

  return (
    <div className="container section account">
      <h1 className="page-title">Кабінет користувача</h1>

      <div className="account__card">
        {customer ? (
          <>
            <p>
              Ви увійшли як <strong>{customer.name}</strong>
            </p>
            <p className="account__lead">
              {customer.email}
              {customer.phone ? ` · ${customer.phone}` : ''}
            </p>
            <p className="hint">Історія замовлень з’явиться тут пізніше.</p>
            <div className="account__actions">
              {canSeeAdminLink && <AdminLoginButton />}
              <LogoutButton />
            </div>
          </>
        ) : isAdminUser ? (
          <>
            <p className="account__lead">Ви увійшли як адміністратор.</p>
            <Link href="/admin" className="btn btn--outline">
              Перейти в адмінку
            </Link>
          </>
        ) : (
          <>
            <p className="account__lead">
              Увійдіть або створіть акаунт, щоб оформлювати замовлення швидше.
            </p>
            <AuthButtons />
          </>
        )}
      </div>
    </div>
  )
}
