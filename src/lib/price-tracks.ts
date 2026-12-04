import 'server-only'
import { prisma } from '@/src/lib/prisma'

export async function recordPriceChange(productId: number, price: number) {
  if (!Number.isSafeInteger(productId) || productId <= 0) {
    throw new RangeError('Product ID must be a positive safe integer.')
  }

  if (!Number.isFinite(price) || price < 0) {
    throw new RangeError('Price must be a finite, non-negative number.')
  }

  const latestTrack = await prisma.priceTrack.findFirst({
    where: { productId },
    orderBy: [{ date: 'desc' }, { id: 'desc' }],
  })

  if (latestTrack?.price === price) {
    return latestTrack
  }

  return prisma.priceTrack.create({
    data: { productId, price },
  })
}

export async function getPriceHistory(productId: number) {
  if (!Number.isSafeInteger(productId) || productId <= 0) {
    throw new RangeError('Product ID must be a positive safe integer.')
  }

  return prisma.priceTrack.findMany({
    where: { productId },
    orderBy: [{ date: 'asc' }, { id: 'asc' }],
    select: { price: true, date: true },
  })
}
