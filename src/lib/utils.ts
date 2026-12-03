import clsx, { type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cx(...args: ClassValue[]) {
  return twMerge(clsx(...args))
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(price)
}

export function getPriceDiscount(currentPrice: number, previousPrice: number | null) {
  if (previousPrice === null || previousPrice <= 0 || previousPrice <= currentPrice) {
    return null
  }

  return {
    previousPrice,
    percentage: Math.round(((previousPrice - currentPrice) / previousPrice) * 100),
  }
}
