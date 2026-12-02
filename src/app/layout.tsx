import './globals.css'

import type { Metadata } from 'next'
import { Geist } from 'next/font/google'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Precios Track',
  description: 'Seguimientos de precios a lo largo del tiempo de Compra Gamer',
}

export default function RootLayout({ children }: { children: Readonly<React.ReactNode> }) {
  return (
    <html lang="es" className={`${geistSans.className} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  )
}
