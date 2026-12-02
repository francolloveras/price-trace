'use client'

import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import type { ProductCharacteristic } from '@/src/lib/products'
import { cx } from '@/src/lib/utils'

const tabs: { id: string; label: string }[] = [
  { id: 'characteristics', label: 'Características' },
  { id: 'price-history', label: 'Historial de precio' },
]

export default function ProductDetailTabs({ characteristics }: { characteristics: ProductCharacteristic[] }) {
  const [activeTab, setActiveTab] = useState('characteristics')
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({
    characteristics: null,
    'price-history': null,
  })
  const groupedCharacteristics = useMemo(() => {
    const groups = new Map<
      number,
      { id: number; name: string; order: number; characteristics: ProductCharacteristic[] }
    >()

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
  }, [characteristics])

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    let nextIndex: number

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (currentIndex + 1) % tabs.length
        break
      case 'ArrowLeft':
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = tabs.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    const nextTab = tabs[nextIndex].id
    setActiveTab(nextTab)
    tabRefs.current[nextTab]?.focus()
  }

  return (
    <div className="space-y-3">
      <div
        className="p-1.5 bg-white rounded-xl border border-neutral-200"
        role="tablist"
        aria-label="Información del producto"
      >
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(element) => {
              tabRefs.current[tab.id] = element
            }}
            id={`product-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`product-panel-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={(event) => handleTabKeyDown(event, index)}
            className={cx(
              'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-white text-neutral-600 hover:text-neutral-900',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <section className="rounded-xl border border-neutral-200 bg-white p-5">
        <div
          id="product-panel-characteristics"
          role="tabpanel"
          aria-labelledby="product-tab-characteristics"
          tabIndex={0}
          hidden={activeTab !== 'characteristics'}
        >
          {groupedCharacteristics.length > 0 ? (
            <div className="space-y-6">
              {groupedCharacteristics.map((group) => (
                <section key={group.id} aria-labelledby={`characteristic-group-${group.id}`}>
                  <h3 id={`characteristic-group-${group.id}`} className="mb-2 font-semibold text-neutral-900">
                    {group.name}
                  </h3>
                  <dl className="grid grid-cols-1 divide-y divide-neutral-100 sm:grid-cols-2 sm:gap-x-8">
                    {group.characteristics.map((characteristic, index) => (
                      <div key={`${characteristic.id}-${index}`} className="grid grid-cols-2 gap-4 py-3 text-sm">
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
              ))}
            </div>
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-neutral-50 px-6 text-center">
              <h2 className="font-semibold text-neutral-900">Sin características</h2>
              <p className="mt-2 max-w-md text-sm text-neutral-600">
                No hay características disponibles para este producto.
              </p>
            </div>
          )}
        </div>
        <div
          id="product-panel-price-history"
          role="tabpanel"
          aria-labelledby="product-tab-price-history"
          tabIndex={0}
          hidden={activeTab !== 'price-history'}
        >
          <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-neutral-50 px-6 text-center">
            <h2 className="font-semibold text-neutral-900">Seguimiento de precios</h2>
            <p className="mt-2 max-w-md text-sm text-neutral-600">
              El gráfico del historial de precios estará disponible próximamente.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
