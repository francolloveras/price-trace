'use client'

import type { ProductCharacteristic } from '@/src/lib/products'
import Tabs, { type TabItem } from '@/src/components/ui/tab'

interface IncludedProductCharacteristics {
  id: number
  name: string
  quantity: number
  characteristics: ProductCharacteristic[]
}

interface CharacteristicGroup {
  id: number
  name: string
  order: number
  characteristics: ProductCharacteristic[]
}

interface ProductDetailTabsProps {
  characteristics: ProductCharacteristic[]
  includedProducts: IncludedProductCharacteristics[]
}

function groupCharacteristics(characteristics: ProductCharacteristic[]): CharacteristicGroup[] {
  const groups = new Map<number, CharacteristicGroup>()

  for (const characteristic of characteristics) {
    let group = groups.get(characteristic.groupId)

    if (!group) {
      group = {
        id: characteristic.groupId,
        name: characteristic.groupName,
        order: characteristic.categoryOrder,
        characteristics: [],
      }
      groups.set(characteristic.groupId, group)
    }

    group.characteristics.push(characteristic)
  }

  return [...groups.values()].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'es'))
}

function CharacteristicGroups({ groups, idPrefix }: { groups: CharacteristicGroup[]; idPrefix: string }) {
  return (
    <div className="space-y-6">
      {groups.map((group, index) => {
        const headingId = `${idPrefix}-group-${group.id}-${index}`

        return (
          <section key={headingId} aria-labelledby={headingId}>
            <h3 id={headingId} className="mb-2 font-semibold text-neutral-900">
              {group.name}
            </h3>
            <dl className="grid grid-cols-1 divide-y divide-neutral-100 sm:grid-cols-2 sm:gap-x-8">
              {group.characteristics.map((characteristic, characteristicIndex) => (
                <div
                  key={`${characteristic.id}-${characteristicIndex}`}
                  className="grid grid-cols-2 gap-4 py-3 text-sm"
                >
                  <dt className="text-neutral-500 uppercase">{characteristic.label}</dt>
                  <dd className="font-medium text-neutral-900">
                    {characteristic.type === 'booleano'
                      ? characteristic.value === '1'
                        ? 'Sí'
                        : 'No'
                      : characteristic.value}
                    {characteristic.units ? ` ${characteristic.units}` : ''}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )
      })}
    </div>
  )
}

function NoCharacteristics() {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-neutral-50 px-6 text-center">
      <h2 className="font-semibold text-neutral-900">Sin características</h2>
      <p className="mt-2 max-w-md text-sm text-neutral-600">
        No hay características disponibles para este producto.
      </p>
    </div>
  )
}

export default function ProductDetailTabs({ characteristics, includedProducts }: ProductDetailTabsProps) {
  const includedProductTabs: TabItem[] = includedProducts.map((includedProduct, index) => {
    const id = `included-product-${includedProduct.id}-${index}`
    const groups = groupCharacteristics(includedProduct.characteristics)

    return {
      id,
      label: (
        <span className="inline-flex min-w-0 max-w-full items-center gap-1">
          <span className="min-w-0 truncate">{includedProduct.name}</span>
          {includedProduct.quantity > 1 && <span className="shrink-0">({includedProduct.quantity})</span>}
        </span>
      ),
      title: includedProduct.name,
      content: groups.length > 0 ? <CharacteristicGroups groups={groups} idPrefix={id} /> : <NoCharacteristics />,
    }
  })

  const characteristicsContent =
    includedProductTabs.length > 0 ? (
      <Tabs
        items={includedProductTabs}
        ariaLabel="Características por producto"
        className="space-y-5"
        tabListClassName="mb-5 flex-nowrap overflow-x-auto pb-2"
        tabClassName="max-w-48"
        activeTabClassName="bg-indigo-600 text-white"
        inactiveTabClassName="bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
      />
    ) : characteristics.length > 0 ? (
      <CharacteristicGroups groups={groupCharacteristics(characteristics)} idPrefix="main-product" />
    ) : (
      <NoCharacteristics />
    )

  const tabs: TabItem[] = [
    {
      id: 'characteristics',
      label: 'Características',
      content: characteristicsContent,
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
