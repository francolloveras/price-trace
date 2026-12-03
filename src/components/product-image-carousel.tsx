/* eslint-disable @next/next/no-img-element */
'use client'

import { useState } from 'react'
import { cx } from '@/src/lib/utils'
import { DynamicIcon } from 'lucide-react/dynamic'

interface ProductImageCarouselProps {
  images: string[]
  productName: string
  compact?: boolean
}

export default function ProductImageCarousel({ images, productName, compact = false }: ProductImageCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  if (images.length === 0) {
    return (
      <div
        className={cx(
          'flex items-center justify-center text-sm text-neutral-500',
          compact ? 'h-full w-full' : 'aspect-square rounded-xl border border-neutral-200 bg-white p-5',
        )}
      >
        Imagen no disponible
      </div>
    )
  }

  const showPrevious = () => {
    setActiveIndex((index) => (index - 1 + images.length) % images.length)
  }
  const showNext = () => {
    setActiveIndex((index) => (index + 1) % images.length)
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`Imágenes de ${productName}`}
      className={compact ? 'group h-full w-full' : 'group w-full'}
    >
      <div
        className={cx(
          'relative flex items-center justify-center',
          compact ? 'h-full w-full' : 'aspect-square rounded-xl border border-neutral-200 bg-white p-5',
        )}
      >
        <img
          src={images[activeIndex]}
          alt={`${productName} - imagen ${activeIndex + 1}`}
          className="h-full w-full object-contain"
        />
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={showPrevious}
              aria-label="Imagen anterior"
              className={cx(
                'absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-neutral-800 shadow transition-colors hover:bg-indigo-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
                compact ? 'opacity-0 left-2 size-8 group-hover:opacity-100 transition-opacity' : 'left-3 size-10',
              )}
            >
              <DynamicIcon name="chevron-left" className={compact ? 'size-4' : 'size-5'} />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Imagen siguiente"
              className={cx(
                'absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-neutral-800 shadow transition-colors hover:bg-indigo-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
                compact ? 'opacity-0 right-2 size-8 group-hover:opacity-100 transition-opacity' : 'right-3 size-10',
              )}
            >
              <DynamicIcon name="chevron-right" className={compact ? 'size-4' : 'size-5'} />
            </button>
            <span
              className={cx(
                'absolute rounded-full bg-neutral-900/75 font-medium text-white',
                compact ? 'bottom-2 right-2 px-2 py-0.5 text-[10px]' : 'bottom-3 right-3 px-2.5 py-1 text-xs',
              )}
            >
              {activeIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {!compact && images.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2" role="group" aria-label="Elegir imagen">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Ver imagen ${index + 1}`}
              aria-pressed={activeIndex === index}
              className={cx(
                'size-20 shrink-0 overflow-hidden rounded-lg border bg-white p-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
                activeIndex === index ? 'border-indigo-600' : 'border-neutral-200 hover:border-neutral-400',
              )}
            >
              <img src={image} alt="" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Imagen {activeIndex + 1} de {images.length}
      </p>
    </div>
  )
}
