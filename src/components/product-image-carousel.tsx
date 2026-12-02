/* eslint-disable @next/next/no-img-element */
'use client'

import { useState } from 'react'
import { cx } from '@/src/lib/utils'

interface ProductImageCarouselProps {
  images: string[]
  productName: string
}

export default function ProductImageCarousel({ images, productName }: ProductImageCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  if (images.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-xl border border-neutral-200 bg-white p-5 text-sm text-neutral-500">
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
    <div role="region" aria-roledescription="carousel" aria-label={`Imágenes de ${productName}`} className="w-full">
      <div className="relative flex aspect-square items-center justify-center rounded-xl border border-neutral-200 bg-white p-5">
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
              className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-neutral-800 shadow transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none">
                <path
                  d="m15 18-6-6 6-6"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Imagen siguiente"
              className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-neutral-800 shadow transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none">
                <path
                  d="m9 18 6-6-6-6"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-neutral-900/75 px-2.5 py-1 text-xs font-medium text-white">
              {activeIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {images.length > 1 && (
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
