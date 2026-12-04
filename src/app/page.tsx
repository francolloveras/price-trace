import { Suspense } from 'react'
import { getProducts } from '@/src/lib/products'
import ProductCatalog from '@/src/components/product-catalog'

export default function Home() {
  return (
    <main className="container mx-auto max-w-7xl px-4 py-4 sm:py-5">
      <Suspense fallback={<ProductCatalogFallback />}>
        <ProductCatalogList />
      </Suspense>
    </main>
  )
}

async function ProductCatalogList() {
  const products = await getProducts()

  return <ProductCatalog products={products} />
}

function ProductCatalogFallback() {
  return (
    <div
      className="grid grid-cols-1 gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]"
      aria-busy="true"
      aria-label="Cargando catálogo de productos"
    >
      <span className="sr-only">Cargando productos...</span>
      <aside className="h-fit rounded-xl border border-neutral-200 bg-white p-4 lg:sticky lg:top-4" aria-hidden="true">
        <div className="h-5 w-28 animate-pulse rounded bg-neutral-300" />
        <div className="mt-3 h-9 animate-pulse rounded-lg border border-neutral-200 bg-neutral-50" />
        <div className="mt-4 space-y-1">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className={`flex h-9 items-center justify-between rounded-lg px-3 ${index === 0 ? 'bg-indigo-100' : ''}`}
            >
              <div
                className={`h-3 animate-pulse rounded ${index === 0 ? 'w-16 bg-indigo-200' : 'w-24 bg-neutral-200'}`}
              />
              <div className="h-3 w-5 animate-pulse rounded bg-neutral-200" />
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-3 border-t border-neutral-200 pt-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index}>
              <div className="mb-1.5 h-3 w-16 animate-pulse rounded bg-neutral-200" />
              <div className="h-9 animate-pulse rounded-lg border border-neutral-200 bg-white" />
            </div>
          ))}
        </div>
      </aside>
      <div className="min-w-0" aria-hidden="true">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="h-3 w-32 animate-pulse rounded bg-neutral-200" />
            <div className="h-8 w-56 animate-pulse rounded bg-neutral-300" />
            <div className="h-4 w-72 max-w-full animate-pulse rounded bg-neutral-200" />
          </div>
          <div className="h-7 w-24 shrink-0 animate-pulse rounded-full bg-neutral-200" />
        </div>
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <article
              key={index}
              className="flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white"
            >
              <div className="flex aspect-square items-center justify-center p-5">
                <div className="aspect-square w-3/4 animate-pulse rounded-xl bg-neutral-100" />
              </div>
              <div className="flex min-h-52 flex-1 flex-col p-4">
                <div className="h-3 w-1/3 animate-pulse rounded bg-neutral-200" />
                <div className="mt-3 h-12 space-y-2">
                  <div className="h-4 w-full animate-pulse rounded bg-neutral-300" />
                  <div className="h-4 w-4/5 animate-pulse rounded bg-neutral-300" />
                </div>
                <div className="mt-4 h-6 w-2/5 animate-pulse rounded bg-neutral-300" />
                <div className="mt-2 h-5 w-1/3 animate-pulse rounded bg-neutral-200" />
                <div className="mt-auto border-t border-neutral-100 pt-4">
                  <div className="h-4 w-full animate-pulse rounded bg-neutral-200" />
                </div>
                <div className="mt-4 h-10 w-full animate-pulse rounded-lg bg-neutral-100" />
              </div>
            </article>
          ))}
        </section>
      </div>
    </div>
  )
}
