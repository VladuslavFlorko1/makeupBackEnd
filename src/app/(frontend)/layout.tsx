import type { Metadata } from 'next'
import React from 'react'
import './globals.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'


export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Магазин косметики',
  description: 'Інтернет-магазин косметики',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>
        <Header />
        <main className="main">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
