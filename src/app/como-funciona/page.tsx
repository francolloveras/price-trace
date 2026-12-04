import Link from 'next/link'

export default function HowItWorksPage() {
  return (
    <main className="container mx-auto max-w-4xl px-4">
      <div className="mb-8">
        <p className="text-sm font-semibold text-indigo-600">Precios Track</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">Cómo funciona</h1>
        <p className="mt-4 max-w-2xl text-lg leading-7 text-neutral-600">
          Consultá productos y seguí los cambios de sus precios a medida que se registran.
        </p>
      </div>
      <div className="space-y-6">
        <section className="rounded-xl border border-neutral-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-neutral-900">No somos una tienda</h2>
          <div className="mt-3 space-y-3 text-neutral-600">
            <p>
              Precios Track es un proyecto informativo independiente. No vendemos productos, no procesamos compras ni
              somos Compra Gamer.
            </p>
            <p>
              La información de productos y precios que mostramos proviene de{' '}
              <a
                href="https://www.compragamer.com"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-indigo-600 underline decoration-indigo-200 underline-offset-2 hover:text-indigo-700"
              >
                Compra Gamer
              </a>
              . Los precios, la disponibilidad y otros datos pueden cambiar; consultá el sitio de Compra Gamer para
              confirmar la información vigente y realizar cualquier compra.
            </p>
          </div>
        </section>
        <section className="rounded-xl border border-neutral-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-neutral-900">Cómo se registra el historial</h2>
          <p className="mt-3 text-neutral-600">
            Cuando abrís el detalle de un producto, Precios Track toma el precio publicado en la información disponible
            de Compra Gamer y lo compara con el último precio guardado para ese producto.
          </p>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            <li className="rounded-lg bg-neutral-50 p-4">
              <p className="text-sm font-semibold text-neutral-900">1. Se consulta</p>
              <p className="mt-2 text-sm leading-6 text-neutral-600">
                Al visitar una página de producto, se usa su precio actual para actualizar el seguimiento.
              </p>
            </li>
            <li className="rounded-lg bg-neutral-50 p-4">
              <p className="text-sm font-semibold text-neutral-900">2. Se compara</p>
              <p className="mt-2 text-sm leading-6 text-neutral-600">
                La primera visita guarda un precio de referencia. En las siguientes, si el precio no cambió no se agrega
                un registro duplicado; si es distinto, se guarda el nuevo valor con la fecha y hora del registro.
              </p>
            </li>
            <li className="rounded-lg bg-neutral-50 p-4">
              <p className="text-sm font-semibold text-neutral-900">3. Se muestra</p>
              <p className="mt-2 text-sm leading-6 text-neutral-600">
                Los cambios guardados aparecen como una línea de tiempo y un gráfico en la pestaña «Historial de
                precio» del producto.
              </p>
            </li>
          </ol>
          <p className="mt-5 rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm leading-6 text-indigo-900">
            El registro se activa cuando alguien visita el detalle del producto; no es un rastreo automático diario de
            todo el catálogo. Por eso, el historial depende de las visitas y empieza a acumular datos desde que se
            habilitó el seguimiento.
          </p>
        </section>
      </div>
      <p className="mt-8 text-sm text-neutral-600">
        <Link href="/" className="font-medium text-indigo-600 transition-colors hover:text-indigo-700">
          Volver al catálogo
        </Link>
      </p>
    </main>
  )
}
