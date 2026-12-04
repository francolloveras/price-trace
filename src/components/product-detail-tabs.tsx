'use client'

import type { ProductCharacteristic } from '@/src/lib/products'
import Tabs, { type TabItem } from '@/src/components/ui/tab'
import ProductCharacteristicsTab from '@/src/components/product-characteristics-tab'

interface IncludedProductCharacteristics {
  id: number
  name: string
  quantity: number
  characteristics: ProductCharacteristic[]
}

interface ProductDetailTabsProps {
  characteristics: ProductCharacteristic[]
  includedProducts: IncludedProductCharacteristics[]
}

export default function ProductDetailTabs({ characteristics, includedProducts }: ProductDetailTabsProps) {
  const tabs: TabItem[] = [
    {
      id: 'characteristics',
      label: 'Características',
      content: <ProductCharacteristicsTab characteristics={characteristics} includedProducts={includedProducts} />,
    },
    {
      id: 'price-history',
      label: 'Historial de precio',
      content: (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-neutral-50 px-6 text-center">
          <h2 className="font-semibold text-neutral-900">Seguimiento de precios</h2>
          <p className="mt-2 max-w-md text-sm text-neutral-600">
            El gráfico del historial de precios estará disponible próximamente.
          </p>
        </div>
      ),
    },
  ]

  return (
    <Tabs
      items={tabs}
      ariaLabel="Información del producto"
      className="space-y-3"
      tabListClassName="p-1.5 bg-white rounded-xl border border-neutral-200"
      tabClassName="rounded-lg px-4 py-2"
      activeTabClassName="bg-indigo-600 text-white shadow"
      inactiveTabClassName="bg-white text-neutral-600 hover:text-neutral-900"
      panelsClassName="rounded-xl border border-neutral-200 bg-white p-5"
    />
  )
}
