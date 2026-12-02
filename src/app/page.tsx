import { getProducts } from '@/src/lib/products'
import ProductCard from '@/src/components/product-card'

export default async function Home() {
  const products = await getProducts()

  return (
    <main className="container mx-auto grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </main>
  )
}
