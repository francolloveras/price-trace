/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { Product } from '@/src/lib/products'
import { formatPrice, getPriceDiscount } from '@/src/lib/utils'

export default function ProductCard({ product }: { product: Product }) {
  const image = product.images.find(({ url }) => url)?.url
  const cashDiscount = getPriceDiscount(product.specialPrice, product.previousSpecialPrice)
  const isAvailable = product.isSellable && product.stock > 0

  return (
    <Link href={`/products/${product.id}`} className="group block h-full">
      <article className="flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs transition-shadow group-hover:shadow-md">
        <div className="relative flex aspect-square items-center justify-center p-5">
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            {product.sale && (
              <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700">Oferta</span>
            )}
            {product.isOutlet && (
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">Outlet</span>
            )}
            {product.comboSpecialPrice && (
              <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-800">
                Combo
              </span>
            )}
          </div>
          {image ? (
            <img src={image} alt={product.name} className="h-full w-full object-contain" />
          ) : (
            <span className="text-sm text-neutral-500">Imagen no disponible</span>
          )}
        </div>
        <div className="flex min-h-52 flex-1 flex-col p-4">
          <p className="mb-2 text-xs font-medium text-neutral-500">{product.subcategory?.name ?? 'Sin categoría'}</p>
          <h2 className="line-clamp-2 min-h-12 text-sm font-medium leading-6 text-neutral-900">{product.name}</h2>
          <div className="mt-4">
            <p className="text-xl font-bold tracking-tight text-neutral-950">{formatPrice(product.specialPrice)}</p>
            <div className="mt-1 flex h-5 items-center gap-2">
              {cashDiscount && (
                <>
                  <span className="text-sm text-neutral-500 line-through">
                    {formatPrice(cashDiscount.previousPrice)}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">{cashDiscount.percentage}% menos</span>
                </>
              )}
            </div>
          </div>
          <div className="mt-auto flex items-center justify-between border-t border-neutral-100 pt-4 text-xs">
            <span className="font-medium text-neutral-500">
              Precio de lista <strong className="font-medium text-neutral-800">{formatPrice(product.listPrice)}</strong>
            </span>
            <span className={isAvailable ? 'font-medium text-emerald-700' : 'font-medium text-neutral-500'}>
              {isAvailable ? `Disponible · ${product.stock} en stock` : 'Sin stock'}
            </span>
          </div>
          <span className="mt-4 inline-flex w-full justify-center rounded-lg bg-neutral-100 px-4 py-2.5 text-sm font-semibold text-neutral-800 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
            Ver detalles
          </span>
        </div>
      </article>
    </Link>
  )
}
