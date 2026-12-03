'use client'

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cx } from '@/src/lib/utils'

export interface TabItem {
  id: string
  label: ReactNode
  content: ReactNode
  title?: string
}

interface TabsProps {
  items: TabItem[]
  ariaLabel: string
  defaultTabId?: string
  className?: string
  tabListClassName?: string
  tabClassName?: string
  activeTabClassName?: string
  inactiveTabClassName?: string
  panelsClassName?: string
  panelClassName?: string
}

export default function Tabs({
  items,
  ariaLabel,
  defaultTabId,
  className,
  tabListClassName,
  tabClassName,
  activeTabClassName,
  inactiveTabClassName,
  panelsClassName,
  panelClassName,
}: TabsProps) {
  const instanceId = useId()
  const [activeTabId, setActiveTabId] = useState<string | null>(defaultTabId ?? items[0]?.id ?? null)
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const selectedTabId = items.some(({ id }) => id === activeTabId) ? activeTabId : items[0]?.id

  function getTabId(id: string) {
    return `${instanceId}-tab-${id}`
  }

  function getPanelId(id: string) {
    return `${instanceId}-panel-${id}`
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    let nextIndex: number

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (currentIndex + 1) % items.length
        break
      case 'ArrowLeft':
        nextIndex = (currentIndex - 1 + items.length) % items.length
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = items.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    const nextTabId = items[nextIndex].id
    setActiveTabId(nextTabId)
    tabRefs.current[nextTabId]?.focus()
  }

  return (
    <div className={className}>
      <div
        className={cx('flex flex-wrap gap-2', tabListClassName)}
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
      >
        {items.map((item, index) => (
          <button
            key={item.id}
            ref={(element) => {
              tabRefs.current[item.id] = element
            }}
            id={getTabId(item.id)}
            type="button"
            role="tab"
            aria-selected={selectedTabId === item.id}
            aria-controls={getPanelId(item.id)}
            tabIndex={selectedTabId === item.id ? 0 : -1}
            title={item.title}
            onClick={() => setActiveTabId(item.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cx(
              'shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
              tabClassName,
              selectedTabId === item.id ? activeTabClassName : inactiveTabClassName,
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className={panelsClassName}>
        {items.map((item) => (
          <div
            key={item.id}
            id={getPanelId(item.id)}
            role="tabpanel"
            aria-labelledby={getTabId(item.id)}
            tabIndex={0}
            hidden={selectedTabId !== item.id}
            className={panelClassName}
          >
            {item.content}
          </div>
        ))}
      </div>
    </div>
  )
}