// src/pages/ProductListPage.jsx
// Halaman daftar produk: data produk dari product-service, rating dari review-service.

import { getProductsWithRating } from '../api/aggregate'
import AsyncView from '../components/AsyncView'
import ProductCard from '../components/ProductCard'
import { useAsync } from '../hooks/useAsync'

export default function ProductListPage() {
  const { loading, data, error, reload } = useAsync(getProductsWithRating)

  return (
    <section>
      <header className="page-head">
        <h1>Perlengkapan meja kerja</h1>
        <p className="lead">
          Keyboard, mouse, dan monitor untuk belajar dan bekerja. Buka produk untuk membaca review
          pembeli.
        </p>
      </header>
      <AsyncView loading={loading} error={error} onRetry={reload}>
        {data && (
          <div className="grid">
            {data.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </AsyncView>
    </section>
  )
}
