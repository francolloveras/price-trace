import { Product } from '@/src/lib/products'
import { DynamicIcon } from 'lucide-react/dynamic'
import Link from 'next/link'

export default function ProductBreadcrumb({ product }: { product: Product }) {
  return (
    <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-2 text-sm">
      <Link
        href={product.subcategoryId ? `/?categoriaId=${product.subcategoryId}` : '/'}
        aria-label="Volver al catálogo"
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:text-indigo-600"
      >
        <DynamicIcon name="arrow-left" size={20} />
      </Link>
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link href="/" className="font-medium text-neutral-600 transition-colors hover:text-indigo-600">
            Inicio
          </Link>
        </li>
        <li aria-hidden="true" className="text-neutral-400">
          /
        </li>
        <li>
          <Link
            href={`/?categoriaId=${product.subcategoryId}`}
            className="font-medium text-neutral-600 transition-colors hover:text-indigo-600"
          >
            {product.subcategory?.name ?? `Subcategoría ${product.subcategoryId}`}
          </Link>
        </li>
        <li aria-hidden="true" className="text-neutral-400">
          /
        </li>
        <li aria-current="page" className="max-w-full truncate font-semibold text-neutral-950">
          {product.name}
        </li>
      </ol>
    </nav>
  )
}
