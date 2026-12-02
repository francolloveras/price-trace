'use client'

import { useMemo, useState } from 'react'
import ProductCard from '@/src/components/product-card'
import { cx } from '@/src/lib/utils'
import { Product } from '@/src/lib/products'

export default function ProductCatalog({ products }: { products: Product[] }) {
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<number | null>(null)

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
  const visibleProducts = products.filter(
    (product) => selectedSubcategoryId === null || product.subcategoryId === selectedSubcategoryId,
  )

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por subcategoría">
        <span className="mr-1 text-sm font-medium text-neutral-600">Categorías:</span>
        <button
          type="button"
          aria-pressed={selectedSubcategoryId === null}
          onClick={() => setSelectedSubcategoryId(null)}
          className={cx(
            'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
            selectedSubcategoryId === null
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-neutral-600 hover:bg-neutral-200',
          )}
        >
          Todas {`(${products.length})`}
        </button>
        {subcategories.map((subcategory) => (
          <button
            key={subcategory.id}
            type="button"
            aria-pressed={selectedSubcategoryId === subcategory.id}
            onClick={() => setSelectedSubcategoryId(subcategory.id)}
            className={cx(
              'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
              selectedSubcategoryId === subcategory.id
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-neutral-600 hover:bg-neutral-200',
            )}
          >
            {subcategory.name} {`(${subcategoryCounts.get(subcategory.id) ?? 0})`}
          </button>
        ))}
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
