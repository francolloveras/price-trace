'use client'

import { useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import ProductCard from '@/src/components/product-card'
import { cx } from '@/src/lib/utils'
import { Product } from '@/src/lib/products'
import { DynamicIcon } from 'lucide-react/dynamic'

export default function ProductCatalog({ products }: { products: Product[] }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [categorySearch, setCategorySearch] = useState('')

  const categoryParam = searchParams.get('categoriaId')
  const categoryId = categoryParam && /^\d+$/.test(categoryParam) ? Number(categoryParam) : null
  const selectedSubcategoryId =
    categoryId !== null && products.some(({ subcategoryId }) => subcategoryId === categoryId) ? categoryId : null

  const sortParam = searchParams.get('ordenPrecio')
  const priceSortDirection: 'asc' | 'desc' | null = sortParam === 'asc' || sortParam === 'desc' ? sortParam : null

  const outletParam = searchParams.get('outlet')
  const outlet: boolean | null = outletParam === 'true' ? true : outletParam === 'false' ? false : null

  const comboParam = searchParams.get('combo')
  const combo: boolean | null = comboParam === 'true' ? true : comboParam === 'false' ? false : null

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString())

    for (const [key, value] of Object.entries(updates)) {
      if (value === null) {
        params.delete(key)
      } else {
        params.set(key, value)
      }
    }

    const query = params.toString()
    router.replace(query ? `/?${query}` : '/', { scroll: false })
  }

  const subcategories = useMemo(() => {
    const subcategoriesById = new Map<number, string>()

    for (const product of products) {
      if (!subcategoriesById.has(product.subcategoryId)) {
        subcategoriesById.set(
          product.subcategoryId,
          product.subcategory?.name ?? `Subcategoría ${product.subcategoryId}`,
        )
      }
    }

    return [...subcategoriesById.entries()]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, 'es') || a.id - b.id)
  }, [products])

  const selectedSubcategory = subcategories.find(({ id }) => id === selectedSubcategoryId)

  const filteredSubcategories = useMemo(() => {
    const searchTerm = categorySearch.trim().toLocaleLowerCase('es')

    return subcategories.filter((subcategory) => subcategory.name.toLocaleLowerCase('es').includes(searchTerm))
  }, [subcategories, categorySearch])

  const subcategoryCounts = useMemo(
    () =>
      products.reduce((counts, product) => {
        counts.set(product.subcategoryId, (counts.get(product.subcategoryId) ?? 0) + 1)
        return counts
      }, new Map<number, number>()),
    [products],
  )

  const productsInSelectedSubcategory = useMemo(
    () =>
      products.filter((product) => selectedSubcategoryId === null || product.subcategoryId === selectedSubcategoryId),
    [products, selectedSubcategoryId],
  )

  const outletCounts = useMemo(
    () => ({
      all: productsInSelectedSubcategory.length,
      outlet: productsInSelectedSubcategory.filter((product) => product.isOutlet).length,
      nonOutlet: productsInSelectedSubcategory.filter((product) => !product.isOutlet).length,
    }),
    [productsInSelectedSubcategory],
  )

  const comboCounts = useMemo(
    () => ({
      all: productsInSelectedSubcategory.length,
      combo: productsInSelectedSubcategory.filter((product) => product.comboSpecialPrice !== null).length,
      nonCombo: productsInSelectedSubcategory.filter((product) => product.comboSpecialPrice === null).length,
    }),
    [productsInSelectedSubcategory],
  )

  const visibleProducts = useMemo(() => {
    const filteredProducts = productsInSelectedSubcategory.filter(
      (product) =>
        (outlet === null || product.isOutlet === outlet) &&
        (combo === null || (product.comboSpecialPrice !== null) === combo),
    )

    if (priceSortDirection === null) {
      return filteredProducts
    }

    return [...filteredProducts].sort((a, b) => {
      const priceDifference = a.specialPrice - b.specialPrice

      if (priceDifference === 0) {
        return a.id - b.id
      }

      return priceSortDirection === 'asc' ? priceDifference : -priceDifference
    })
  }, [productsInSelectedSubcategory, priceSortDirection, outlet, combo])

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside
        className="h-fit rounded-xl border border-neutral-200 bg-white p-4 lg:sticky lg:top-4"
        aria-label="Categorías"
      >
        <h2 className="text-base font-semibold text-neutral-900">Categorías</h2>
        <div className="relative mt-3">
          <DynamicIcon
            name="search"
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="search"
            aria-label="Buscar categorías"
            placeholder="Buscar categoría..."
            value={categorySearch}
            onChange={(event) => setCategorySearch(event.target.value)}
            className="w-full rounded-lg border border-neutral-200 bg-white py-2 pl-9 pr-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <div
          className="mt-4 max-h-[60vh] space-y-1 overflow-y-auto pr-1"
          role="group"
          aria-label="Filtrar por categoría"
        >
          <button
            type="button"
            aria-pressed={selectedSubcategoryId === null}
            onClick={() => updateParams({ categoriaId: null })}
            className={cx(
              'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors',
              selectedSubcategoryId === null ? 'bg-indigo-600 text-white' : 'text-neutral-700 hover:bg-neutral-100',
            )}
          >
            <span>Todas</span>
            <span className={selectedSubcategoryId === null ? 'text-indigo-100' : 'text-neutral-500'}>
              {products.length}
            </span>
          </button>
          {filteredSubcategories.length > 0 ? (
            filteredSubcategories.map((subcategory) => (
              <button
                key={subcategory.id}
                type="button"
                aria-pressed={selectedSubcategoryId === subcategory.id}
                onClick={() => updateParams({ categoriaId: String(subcategory.id) })}
                className={cx(
                  'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                  selectedSubcategoryId === subcategory.id
                    ? 'bg-indigo-600 font-medium text-white'
                    : 'text-neutral-700 hover:bg-neutral-100',
                )}
              >
                <span className="min-w-0 wrap-break-words">{subcategory.name}</span>
                <span
                  className={
                    selectedSubcategoryId === subcategory.id ? 'shrink-0 text-indigo-100' : 'shrink-0 text-neutral-500'
                  }
                >
                  {subcategoryCounts.get(subcategory.id) ?? 0}
                </span>
              </button>
            ))
          ) : (
            <p className="px-3 py-2 text-sm text-neutral-500">No se encontraron categorías.</p>
          )}
        </div>
        <div className="mt-4 space-y-3 border-t border-neutral-200 pt-4">
          <div>
            <label htmlFor="outlet-filter" className="block text-sm font-medium text-neutral-700">
              Outlet
            </label>
            <div className="relative mt-1">
              <select
                id="outlet-filter"
                value={outlet === null ? 'all' : String(outlet)}
                onChange={(event) => updateParams({ outlet: event.target.value === 'all' ? null : event.target.value })}
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                <option value="all">Todos ({outletCounts.all})</option>
                <option value="true">Mostrar outlet ({outletCounts.outlet})</option>
                <option value="false">Ocultar outlet ({outletCounts.nonOutlet})</option>
              </select>
              <DynamicIcon
                name="chevron-down"
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
              />
            </div>
          </div>
          <div>
            <label htmlFor="combo-filter" className="block text-sm font-medium text-neutral-700">
              Combo
            </label>
            <div className="relative mt-1">
              <select
                id="combo-filter"
                value={combo === null ? 'all' : String(combo)}
                onChange={(event) => updateParams({ combo: event.target.value === 'all' ? null : event.target.value })}
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                <option value="all">Todos ({comboCounts.all})</option>
                <option value="true">Mostrar combo ({comboCounts.combo})</option>
                <option value="false">Ocultar combo ({comboCounts.nonCombo})</option>
              </select>
              <DynamicIcon
                name="chevron-down"
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
              />
            </div>
          </div>
          <div>
            <label htmlFor="price-sort" className="block text-sm font-medium text-neutral-700">
              Ordenar por precio
            </label>
            <div className="relative mt-1">
              <select
                id="price-sort"
                value={priceSortDirection ?? 'default'}
                onChange={(event) =>
                  updateParams({ ordenPrecio: event.target.value === 'default' ? null : event.target.value })
                }
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                <option value="default">Predeterminado</option>
                <option value="asc">Menor precio</option>
                <option value="desc">Mayor precio</option>
              </select>
              <DynamicIcon
                name="chevron-down"
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
              />
            </div>
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">Catálogo</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
              {selectedSubcategory?.name ?? 'Todos los productos'}
            </h1>
          </div>
          <span className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-600">
            {visibleProducts.length} {visibleProducts.length === 1 ? 'producto' : 'productos'}
          </span>
        </div>
        {visibleProducts.length > 0 ? (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </section>
        ) : (
          <div className="rounded-xl border border-dashed border-neutral-300 bg-white px-6 py-12 text-center">
            <h2 className="font-semibold text-neutral-900">No encontramos productos</h2>
            <p className="mt-2 text-sm text-neutral-600">
              Probá cambiar la categoría o ajustar los filtros seleccionados.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
