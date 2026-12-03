'use client'

import { useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronDown } from 'lucide-react'
import ProductCard from '@/src/components/product-card'
import { cx } from '@/src/lib/utils'
import { Product } from '@/src/lib/products'

export default function ProductCatalog({ products }: { products: Product[] }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const categoryParam = searchParams.get('categoryId')
  const categoryId = categoryParam && /^\d+$/.test(categoryParam) ? Number(categoryParam) : null
  const selectedSubcategoryId =
    categoryId !== null && products.some(({ subcategoryId }) => subcategoryId === categoryId) ? categoryId : null

  const sortParam = searchParams.get('sort')
  const priceSortDirection: 'asc' | 'desc' | null =
    sortParam === 'asc' || sortParam === 'desc' ? sortParam : null

  const outletParam = searchParams.get('outlet')
  const outlet: boolean | null =
    outletParam === 'true' ? true : outletParam === 'false' ? false : null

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
    <>
      <div className="mb-4">
        <button
          type="button"
          aria-expanded={filtersOpen}
          aria-controls="product-filters"
          onClick={() => setFiltersOpen((isOpen) => !isOpen)}
          className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50"
        >
          Filtros
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 transition-transform ${filtersOpen ? 'rotate-180' : ''}`}
          />
        </button>
        <div
          id="product-filters"
          hidden={!filtersOpen}
          className={cx(
            'mt-3 rounded-xl border border-neutral-200 bg-white p-4',
            filtersOpen ? 'flex flex-col gap-4' : 'hidden',
          )}
        >
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por subcategoría">
            <span className="mr-1 text-sm font-medium text-neutral-600">Categoría:</span>
            <button
              type="button"
              aria-pressed={selectedSubcategoryId === null}
              onClick={() => updateParams({ categoryId: null })}
              className={cx(
                'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                selectedSubcategoryId === null
                  ? 'bg-indigo-600 text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
              )}
            >
              Todas {`(${products.length})`}
            </button>
            {subcategories.map((subcategory) => (
              <button
                key={subcategory.id}
                type="button"
                aria-pressed={selectedSubcategoryId === subcategory.id}
                onClick={() => updateParams({ categoryId: String(subcategory.id) })}
                className={cx(
                  'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                  selectedSubcategoryId === subcategory.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
                )}
              >
                {subcategory.name} {`(${subcategoryCounts.get(subcategory.id) ?? 0})`}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por outlet">
            <span className="mr-1 text-sm font-medium text-neutral-600">Outlet:</span>
            <button
              type="button"
              aria-pressed={outlet === null}
              onClick={() => updateParams({ outlet: null })}
              className={cx(
                'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                outlet === null ? 'bg-indigo-600 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
              )}
            >
              Todos ({outletCounts.all})
            </button>
            <button
              type="button"
              aria-pressed={outlet === true}
              onClick={() => updateParams({ outlet: 'true' })}
              className={cx(
                'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                outlet === true ? 'bg-indigo-600 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
              )}
            >
              Mostrar outlet ({outletCounts.outlet})
            </button>
            <button
              type="button"
              aria-pressed={outlet === false}
              onClick={() => updateParams({ outlet: 'false' })}
              className={cx(
                'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                outlet === false ? 'bg-indigo-600 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
              )}
            >
              Ocultar outlet ({outletCounts.nonOutlet})
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por combo">
            <span className="mr-1 text-sm font-medium text-neutral-600">Combo:</span>
            <button
              type="button"
              aria-pressed={combo === null}
              onClick={() => updateParams({ combo: null })}
              className={cx(
                'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                combo === null ? 'bg-indigo-600 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
              )}
            >
              Todos ({comboCounts.all})
            </button>
            <button
              type="button"
              aria-pressed={combo === true}
              onClick={() => updateParams({ combo: 'true' })}
              className={cx(
                'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                combo === true ? 'bg-indigo-600 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
              )}
            >
              Mostrar combo ({comboCounts.combo})
            </button>
            <button
              type="button"
              aria-pressed={combo === false}
              onClick={() => updateParams({ combo: 'false' })}
              className={cx(
                'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                combo === false ? 'bg-indigo-600 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
              )}
            >
              Ocultar combo ({comboCounts.nonCombo})
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Ordenar por precio">
            <span className="mr-1 text-sm font-medium text-neutral-600">Ordenar por:</span>
            <button
              type="button"
              aria-pressed={priceSortDirection === 'asc'}
              onClick={() => updateParams({ sort: 'asc' })}
              className={cx(
                'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                priceSortDirection === 'asc'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
              )}
            >
              Menor precio
            </button>
            <button
              type="button"
              aria-pressed={priceSortDirection === 'desc'}
              onClick={() => updateParams({ sort: 'desc' })}
              className={cx(
                'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                priceSortDirection === 'desc'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
              )}
            >
              Mayor precio
            </button>
          </div>
        </div>
      </div>
      {visibleProducts.length > 0 ? (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      ) : (
        <p className="text-neutral-600">No hay productos que coincidan con los filtros seleccionados.</p>
      )}
    </>
  )
}
