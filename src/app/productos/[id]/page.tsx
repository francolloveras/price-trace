/* eslint-disable @next/next/no-img-element */
import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ProductImageCarousel from '@/src/components/product-image-carousel'
import ProductDetailTabs from '@/src/components/product-detail-tabs'
import { getProductDetails, getProducts } from '@/src/lib/products'
import { cx, formatPrice, getPriceDiscount } from '@/src/lib/utils'
import { DynamicIcon } from 'lucide-react/dynamic'
import { PRODUCT_URL } from '@/src/lib/consts'
import ProductBreadcrumb from '@/src/components/product-breadcrumb'
import { getPriceHistory, recordPriceChange } from '@/src/lib/price-tracks'

export default function ProductDetailPage({ params }: PageProps<'/productos/[id]'>) {
  return (
    <main className="container mx-auto max-w-6xl px-4">
      <Suspense fallback={<ProductDetailFallback />}>
        <ProductDetails params={params} />
      </Suspense>
    </main>
  )
}

async function ProductDetails({ params }: Pick<PageProps<'/productos/[id]'>, 'params'>) {
  const { id } = await params
  const productId = Number(id)

  if (!Number.isSafeInteger(productId) || productId <= 0) {
    notFound()
  }

  const product = (await getProducts()).find(({ id }) => id === productId)

  if (!product) {
    notFound()
  }

  await recordPriceChange(product.id, product.specialPrice)

  const [productDetails, priceHistory] = await Promise.all([getProductDetails(product.id), getPriceHistory(product.id)])

  const includedProductDetails = await Promise.all(
    (productDetails?.includedProducts ?? []).map(async (includedProduct) => ({
      id: includedProduct.id,
      name: includedProduct.name,
      quantity: includedProduct.quantity,
      characteristics: (await getProductDetails(includedProduct.id))?.characteristics ?? [],
    })),
  )

  const imageUrls = product.images.flatMap(({ url }) => (url ? [url] : []))
  const cashDiscount = getPriceDiscount(product.specialPrice, product.previousSpecialPrice)
  const isAvailable = product.isSellable && product.stock > 0

  return (
    <div className="space-y-6">
      <ProductBreadcrumb product={product} />
      <div className="grid gap-8 lg:grid-cols-2">
        <ProductImageCarousel key={product.id} images={imageUrls} productName={product.name} />
        <section>
          <p className="mb-2 text-sm font-medium text-neutral-500">
            {product.subcategory?.name ?? `Subcategoría ${product.subcategoryId}`}
          </p>
          <h1 className="text-2xl font-semibold text-neutral-950">{product.name}</h1>
          <p className="mt-2 text-sm text-neutral-500">{product.primaryCodes?.[0] ?? `Producto #${product.id}`}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
              #{product.id}
            </span>
            {cashDiscount && (
              <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">Oferta</span>
            )}
            {product.isOutlet && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">Outlet</span>
            )}
          </div>
          <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-5">
            <p className="text-3xl font-bold tracking-tight text-neutral-950">{formatPrice(product.specialPrice)}</p>
            {cashDiscount && (
              <div className="mt-2 flex items-center gap-3">
                <span className="text-base text-neutral-500 line-through">
                  {formatPrice(cashDiscount.previousPrice)}
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                  {cashDiscount.percentage}% menos
                </span>
              </div>
            )}
            <div className="mt-3">
              <p className="text-base text-neutral-800">
                Precio de lista{' '}
                <strong className="font-medium text-neutral-900">{formatPrice(product.listPrice)}</strong>
              </p>
              <p className="text-sm text-neutral-800">Abonando con billeteras virtuales o tarjeta de crédito.</p>
            </div>
            <p className={cx('mt-4 text-sm font-medium', isAvailable ? 'text-emerald-700' : 'text-neutral-500')}>
              {isAvailable ? `Disponible · ${product.stock} en stock` : 'Sin stock'}
            </p>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-neutral-200 bg-white p-5 text-sm">
            <div>
              <dt className="text-neutral-500">Subcategoría</dt>
              <dd className="mt-1 font-medium text-neutral-900">
                {product.subcategory?.name ?? `Subcategoría ${product.subcategoryId}`}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500">Garantía</dt>
              <dd className="mt-1 font-medium text-neutral-900">
                {product.warrantyMonths > 0 ? `${product.warrantyMonths} meses` : 'No especificada'}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500">Código</dt>
              <dd className="mt-1 font-medium text-neutral-900">{product.code}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">IVA</dt>
              <dd className="mt-1 font-medium text-neutral-900">{product.vatRate}%</dd>
            </div>
          </dl>
          {product.isOutlet && product.defectDescription && (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
              <h2 className="font-semibold text-amber-900">Detalle de outlet</h2>
              <p className="mt-2 text-sm text-amber-900">{product.defectDescription}</p>
            </div>
          )}
          {product.promotions.length > 0 && (
            <section className="mt-6 rounded-xl border border-neutral-200 bg-white p-5">
              <h2 className="font-semibold text-neutral-900">Promociones</h2>
              <ul className="mt-2 space-y-2 text-sm text-neutral-700">
                {product.promotions.map((promotion, index) => (
                  <li key={promotion.id ?? index}>
                    {promotion.softwareName ?? 'Promoción'}
                    {promotion.quantity ? ` · ${promotion.quantity} unidades` : ''}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {productDetails?.description && (
            <section className="mt-6 rounded-xl border border-neutral-200 bg-white p-5">
              <h2 className="font-semibold text-neutral-900">Descripción</h2>
              <div dangerouslySetInnerHTML={{ __html: productDetails.description }} />
            </section>
          )}
          <a
            href={`${PRODUCT_URL}/${product.name.replace(/\s+/g, '_')}_${product.id}`}
            target="_blank"
            referrerPolicy="no-referrer"
            className="mt-8 inline-flex items-center gap-x-1.5 justify-center py-2.5 px-12 bg-[#ec3309] text-white rounded-xl w-full"
          >
            Comprar en CompraGamer
            <DynamicIcon name="external-link" color="white" size={16} />
          </a>
        </section>
      </div>
      {productDetails && productDetails.includedProducts.length > 0 && (
        <section className="mt-6 rounded-xl border border-neutral-200 bg-white p-5">
          <h2 className="font-semibold text-neutral-900">Productos incluidos en el combo</h2>
          <ul className="mt-3 space-y-2 text-sm text-neutral-700 divide-y divide-neutral-100">
            {productDetails.includedProducts.map((includedProduct, index) => (
              <li key={`${includedProduct.id}-${index}`}>
                <Link
                  href={`/productos/${includedProduct.id}`}
                  target="_blank"
                  className="flex items-center justify-between gap-4 pb-2"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    {includedProduct.imageUrl && (
                      <img src={includedProduct.imageUrl} alt="" className="size-14 shrink-0 object-contain" />
                    )}
                    <span className="min-w-0">{includedProduct.name}</span>
                  </div>
                  <span className="shrink-0 text-neutral-500">
                    {includedProduct.quantity} {includedProduct.quantity === 1 ? 'unidad' : 'unidades'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ProductDetailTabs
        key={product.id}
        characteristics={productDetails?.characteristics ?? []}
        includedProducts={includedProductDetails}
        priceHistory={priceHistory.map(({ price, date }) => ({ price, date: date.toISOString() }))}
      />
    </div>
  )
}

function ProductDetailFallback() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Cargando detalle del producto">
      <span className="sr-only">Cargando producto...</span>
      <nav aria-hidden="true" className="flex items-center gap-2">
        <div className="size-9 animate-pulse rounded-lg bg-neutral-200" />
        <div className="h-4 w-20 animate-pulse rounded bg-neutral-200" />
        <div className="h-4 w-28 animate-pulse rounded bg-neutral-200" />
        <div className="h-4 w-40 animate-pulse rounded bg-neutral-200" />
      </nav>
      <div className="grid gap-8 lg:grid-cols-2" aria-hidden="true">
        <div>
          <div className="flex aspect-square items-center justify-center rounded-xl border border-neutral-200 bg-white p-5">
            <div className="aspect-square w-3/4 animate-pulse rounded-lg bg-neutral-200" />
          </div>
          <div className="mt-4 flex gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="size-20 shrink-0 rounded-lg border border-neutral-200 bg-white p-1"
              >
                <div className="size-full animate-pulse rounded bg-neutral-200" />
              </div>
            ))}
          </div>
        </div>
        <section>
          <div className="mb-2 h-4 w-1/4 animate-pulse rounded bg-neutral-200" />
          <div className="space-y-2">
            <div className="h-7 w-4/5 animate-pulse rounded bg-neutral-200" />
            <div className="h-7 w-3/5 animate-pulse rounded bg-neutral-200" />
          </div>
          <div className="mt-3 h-4 w-1/3 animate-pulse rounded bg-neutral-200" />
          <div className="mt-5 flex gap-2">
            <div className="h-7 w-16 animate-pulse rounded-full bg-neutral-200" />
            <div className="h-7 w-20 animate-pulse rounded-full bg-neutral-200" />
          </div>
          <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-5">
            <div className="h-9 w-2/5 animate-pulse rounded bg-neutral-200" />
            <div className="mt-4 h-4 w-1/2 animate-pulse rounded bg-neutral-200" />
            <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-neutral-200" />
            <div className="mt-4 h-4 w-1/4 animate-pulse rounded bg-neutral-200" />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-neutral-200 bg-white p-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <div className="h-3 w-2/3 animate-pulse rounded bg-neutral-200" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-neutral-200" />
              </div>
            ))}
          </div>
          <div className="mt-8 h-11 animate-pulse rounded-xl bg-neutral-200" />
        </section>
      </div>
      <div aria-hidden="true" className="space-y-3">
        <div className="flex gap-2 rounded-xl border border-neutral-200 bg-white p-1.5">
          <div className="flex h-10 w-36 items-center justify-center rounded-lg bg-indigo-600">
            <div className="h-4 w-24 animate-pulse rounded bg-white/70" />
          </div>
          <div className="flex h-10 w-36 items-center justify-center rounded-lg">
            <div className="h-4 w-24 animate-pulse rounded bg-neutral-200" />
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <div className="mb-2 h-5 w-40 animate-pulse rounded bg-neutral-200" />
          <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="grid grid-cols-2 gap-4 border-b border-neutral-100 py-3">
                <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-200" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-neutral-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
