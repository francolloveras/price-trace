import Link from 'next/link'
import { TrendingUp } from 'lucide-react'

export default function Header() {
  return (
    <header className="border-b border-neutral-200/80 bg-white text-neutral-900">
      <div className="container mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3.5">
        <Link
          href="/"
          className="group inline-flex items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200 transition-transform group-hover:-rotate-3">
            <TrendingUp aria-hidden="true" size={21} strokeWidth={2.25} />
          </span>
          <span className="text-lg font-bold tracking-tight text-neutral-950 sm:text-xl">
            Precios <span className="font-medium text-indigo-600">Track</span>
          </span>
        </Link>
        <nav aria-label="Navegación principal">
          <Link
            href="/como-funciona"
            className="group inline-flex items-center gap-1.5 py-2 text-sm font-medium text-neutral-600 transition-colors hover:text-indigo-600 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
          >
            Cómo funciona
            <span aria-hidden="true" className="h-px w-0 bg-indigo-600 transition-all group-hover:w-3" />
          </Link>
        </nav>
      </div>
    </header>
  )
}
