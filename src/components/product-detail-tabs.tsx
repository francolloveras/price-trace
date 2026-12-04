'use client'

import type { ProductCharacteristic } from '@/src/lib/products'
import Tabs, { type TabItem } from '@/src/components/ui/tab'
import ProductCharacteristicsTab from '@/src/components/product-characteristics-tab'
import ProductPriceHistoryTab, { type PriceHistoryPoint } from '@/src/components/product-price-history-tab'

interface IncludedProductCharacteristics {
  id: number
  name: string
  quantity: number
  characteristics: ProductCharacteristic[]
}

interface ProductDetailTabsProps {
  characteristics: ProductCharacteristic[]
  includedProducts: IncludedProductCharacteristics[]
  priceHistory: PriceHistoryPoint[]
}

export default function ProductDetailTabs({ characteristics, includedProducts, priceHistory }: ProductDetailTabsProps) {
  const tabs: TabItem[] = [
    {
      id: 'characteristics',
      label: 'Características',
      content: <ProductCharacteristicsTab characteristics={characteristics} includedProducts={includedProducts} />,
    },
    {
      id: 'price-history',
      label: 'Historial de precio',
      content: <ProductPriceHistoryTab history={priceHistory} />,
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
