import type { Metadata } from 'next'
import { CheckoutForm } from '@/components/CheckoutForm'

export const metadata: Metadata = { title: 'Оформлення замовлення' }

export default function CheckoutPage() {
  return (
    <div className="container section">
      <CheckoutForm />
    </div>
  )
}
