import Link from 'next/link'

export default function Header() {
  return (
    <header className="bg-white text-neutral-900 border-b border-neutral-200 py-4">
      <div className="container mx-auto px-4">
        <Link href="/">
          <h1 className="text-2xl font-semibold">Precios Track</h1>
        </Link>
      </div>
    </header>
  )
}
