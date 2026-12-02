import { getProducts } from '@/src/lib/products'
import ProductCatalog from '@/src/components/product-catalog'

export default async function Home() {
  const products = await getProducts()

  return (
    <main className="container mx-auto p-4">
      <ProductCatalog products={products} />
    </main>
  )
}
