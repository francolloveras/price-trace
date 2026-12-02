/* eslint-disable @next/next/no-img-element */
import type { Product } from '@/src/lib/products'

const formatPrice = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
})

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const image = product.images.find(({ url }) => url)?.url
  const hasDiscount = product.listPrice > product.specialPrice && product.listPrice > 0
  const discount = hasDiscount ? Math.round((1 - product.specialPrice / product.listPrice) * 100) : 0
  const isAvailable = product.isSellable && product.stock > 0

  return (
    <article className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs transition-shadow hover:shadow-md">
      <div className="relative flex aspect-square items-center justify-center p-5">
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {product.sale && (
            <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700">Oferta</span>
          )}
          {product.isOutlet && (
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">Outlet</span>
          )}
        </div>
        {image ? (
          <img src={image} alt={product.name} className="h-full w-full object-contain" />
        ) : (
          <span className="text-sm text-neutral-500">Imagen no disponible</span>
        )}
      </div>
      <div className="flex min-h-52 flex-col p-4">
        <p className="mb-2 text-xs font-medium text-neutral-500">
          {product.primaryCodes?.[0] ?? `Producto #${product.id}`}
        </p>
        <h2 className="line-clamp-2 min-h-12 text-sm font-medium leading-6 text-neutral-900">{product.name}</h2>

        <div className="mt-4">
          <p className="text-xl font-bold tracking-tight text-neutral-950">{formatPrice.format(product.specialPrice)}</p>
          {hasDiscount && (
            <div className="mt-1 flex items-center gap-2">
              <span className="text-sm text-neutral-500 line-through">{formatPrice.format(product.listPrice)}</span>
              <span className="text-xs font-semibold text-emerald-700">{discount}% menos</span>
            </div>
          )}
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-neutral-100 pt-4 text-xs">
          <span className={isAvailable ? 'font-medium text-emerald-700' : 'font-medium text-neutral-500'}>
            {isAvailable ? `Disponible · ${product.stock} en stock` : 'Sin stock'}
          </span>
          {product.warrantyMonths > 0 && (
            <span className="text-neutral-500">{product.warrantyMonths} meses de garantía</span>
          )}
        </div>
      </div>
    </article>
  )
}
