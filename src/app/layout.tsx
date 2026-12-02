import './globals.css'

import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import Header from '@/src/components/header'
import Footer from '@/src/components/footer'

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
      <body className="min-h-full flex flex-col">
        <Header />
        <div className="flex-1 py-9">{children}</div>
        <Footer />
      </body>
    </html>
  )
}
