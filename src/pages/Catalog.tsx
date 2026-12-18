import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api.ts'
import ProductCard, { type ProductSummary } from '../components/ProductCard.tsx'

type Filters = {
  platforms: string[]
  regions: string[]
}

function Catalog() {
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState<ProductSummary[] | null>(null)
  const [error, setError] = useState(false)
  const [filters, setFilters] = useState<Filters>({ platforms: [], regions: [] })

  const search = params.get('q') ?? ''
  const platform = params.get('platform') ?? ''
  const region = params.get('region') ?? ''
  const minPrice = params.get('min_price') ?? ''
  const maxPrice = params.get('max_price') ?? ''
  const sort = params.get('sort') ?? 'name'

  function update(name: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  useEffect(() => {
    api<Filters>('/filters.php')
      .then(setFilters)
      .catch(() => setError(true))
  }, [])

  useEffect(() => {
    const query = params.toString()
    const timer = setTimeout(() => {
      api<ProductSummary[]>(`/products.php?${query}`)
        .then((data) => {
          setProducts(data)
          setError(false)
        })
        .catch(() => setError(true))
    }, 300)

    return () => clearTimeout(timer)
  }, [params])

  return (
    <main className="page">
      <h1 className="page-title">Store</h1>

      {search && (
        <p className="search-info">
          {products && products.length > 0 && products.every((product) => product.fuzzy)
            ? 'Showing closest matches for'
            : 'Search:'}{' '}
          <strong>“{search}”</strong>
          <button type="button" className="link-button" onClick={() => update('q', '')}>
            Clear
          </button>
        </p>
      )}

      <div className="toolbar">
        <select value={platform} onChange={(event) => update('platform', event.target.value)} aria-label="Platform">
          <option value="">All platforms</option>
          {filters.platforms.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select value={region} onChange={(event) => update('region', event.target.value)} aria-label="Region">
          <option value="">All regions</option>
          {filters.regions.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <input
          className="price-input"
          type="number"
          min="0"
          placeholder="Min price"
          value={minPrice}
          onChange={(event) => update('min_price', event.target.value)}
        />

        <input
          className="price-input"
          type="number"
          min="0"
          placeholder="Max price"
          value={maxPrice}
          onChange={(event) => update('max_price', event.target.value)}
        />

        <select value={sort} onChange={(event) => update('sort', event.target.value)} aria-label="Sort">
          <option value="name">Name (A–Z)</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>

        {products && <span className="result-count">{products.length} results</span>}
      </div>

      {error && <p className="page-status" role="alert">Failed to load products.</p>}
      {!error && products === null && <p className="page-status">Loading products…</p>}
      {products?.length === 0 && (
        <p className="page-status">
          No results found. <Link to="/store">Show all products</Link>
        </p>
      )}

      {products && products.length > 0 && (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  )
}

export default Catalog
