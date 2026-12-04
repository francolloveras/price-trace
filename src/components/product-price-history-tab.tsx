'use client'

import { formatPrice } from '@/src/lib/utils'

export interface PriceHistoryPoint {
  price: number
  date: string
}

const timelineDateFormatter = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'America/Argentina/Buenos_Aires',
})

const timelineDateTimeFormatter = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'America/Argentina/Buenos_Aires',
})

export default function ProductPriceHistoryTab({ history }: { history: PriceHistoryPoint[] }) {
  if (history.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-neutral-50 px-6 text-center">
        <h2 className="font-semibold text-neutral-900">Sin historial de precios</h2>
        <p className="mt-2 max-w-md text-sm text-neutral-600">
          Todavía no hay cambios de precio registrados para este producto.
        </p>
      </div>
    )
  }

  const chart = { left: 100, right: 780, top: 24, bottom: 212 }
  const prices = history.map(({ price }) => price)
  const minPrice = Math.min(...prices)
  const maxPrice = Math.max(...prices)
  const firstTimestamp = new Date(history[0].date).getTime()
  const lastTimestamp = new Date(history[history.length - 1].date).getTime()
  const timestampRange = lastTimestamp - firstTimestamp
  const priceRange = maxPrice - minPrice
  const points = history.map((point, index) => {
    const timestamp = new Date(point.date).getTime()
    const x =
      history.length === 1
        ? (chart.left + chart.right) / 2
        : timestampRange > 0
          ? chart.left + ((timestamp - firstTimestamp) / timestampRange) * (chart.right - chart.left)
          : chart.left + (index / (history.length - 1)) * (chart.right - chart.left)
    const y =
      priceRange > 0
        ? chart.bottom - ((point.price - minPrice) / priceRange) * (chart.bottom - chart.top)
        : (chart.top + chart.bottom) / 2

    return { ...point, x, y }
  })
  const priceLabels = [maxPrice, (maxPrice + minPrice) / 2, minPrice]

  return (
    <section aria-labelledby="price-history-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="price-history-heading" className="font-semibold text-neutral-900">
            Evolución del precio
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            {history.length} {history.length === 1 ? 'registro' : 'registros'} de cambios
          </p>
        </div>
        <p className="text-right">
          <span className="block text-xs text-neutral-500">Precio actual registrado</span>
          <strong className="text-lg text-neutral-900">{formatPrice(history[history.length - 1].price)}</strong>
        </p>
      </div>
      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white p-3 sm:p-5">
        <svg
          viewBox="0 0 800 260"
          role="img"
          aria-label="Gráfico de cambios del precio a lo largo del tiempo"
          className="mx-auto h-56 w-full max-w-5xl"
        >
          {priceLabels.map((price, index) => {
            const y = chart.top + (index / 2) * (chart.bottom - chart.top)

            return (
              <g key={`${price}-${index}`}>
                <line
                  x1={chart.left}
                  x2={chart.right}
                  y1={y}
                  y2={y}
                  stroke="#e5e7eb"
                  strokeDasharray={index === 2 ? undefined : '4 5'}
                />
                <text x="0" y={y + 4} fill="#737373" fontSize="12">
                  {formatPrice(price)}
                </text>
              </g>
            )
          })}
          <polyline
            points={points.map(({ x, y }) => `${x},${y}`).join(' ')}
            fill="none"
            stroke="#4f46e5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />
          {points.map((point, index) => (
            <g key={`${point.date}-${index}`}>
              <title>{`${formatPrice(point.price)} · ${timelineDateTimeFormatter.format(new Date(point.date))}`}</title>
              <circle
                cx={point.x}
                cy={point.y}
                r="5"
                fill="#fff"
                stroke="#4f46e5"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
        </svg>
        <div className="mx-auto flex w-full max-w-5xl justify-between pl-25 text-xs text-neutral-500">
          <time dateTime={history[0].date}>{timelineDateFormatter.format(new Date(history[0].date))}</time>
          <time dateTime={history[history.length - 1].date}>
            {timelineDateFormatter.format(new Date(history[history.length - 1].date))}
          </time>
        </div>
      </div>
      <ol
        aria-label="Registros de cambios de precio"
        className="grid max-h-48 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2"
      >
        {points.map((point, index) => (
          <li
            key={`${point.date}-${index}`}
            className="flex items-center justify-between gap-4 rounded-lg bg-neutral-50 px-3 py-2 text-sm"
          >
            <time dateTime={point.date} className="text-neutral-500">
              {timelineDateTimeFormatter.format(new Date(point.date))}
            </time>
            <strong className="shrink-0 font-medium text-neutral-900">{formatPrice(point.price)}</strong>
          </li>
        ))}
      </ol>
    </section>
  )
}
