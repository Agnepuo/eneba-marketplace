import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, showPlaceholder } from '../api.ts'
import ProductCard, { type ProductSummary } from '../components/ProductCard.tsx'

type Banner = {
  title: string
  subtitle: string
  button_text: string
  image: string
  link: string
}

function useBlock<T>(path: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    api<T>(path)
      .then(setData)
      .catch(() => setError(true))
  }, [path])

  return { data, error }
}

function BannerBlock() {
  const { data: banner, error } = useBlock<Banner | null>('/banner.php')

  if (error || !banner) return null

  return (
    <section className="banner">
      <div className="banner-text">
        <h1>{banner.title}</h1>
        <p>{banner.subtitle}</p>
        <Link to={banner.link} className="button">
          {banner.button_text}
        </Link>
      </div>
      <img className="banner-image" src={banner.image} alt="" onError={showPlaceholder} />
    </section>
  )
}

function ProductBlock({ title, path, link }: { title: string; path: string; link: string }) {
  const { data: products, error } = useBlock<ProductSummary[]>(path)

  return (
    <section className="home-block">
      <div className="block-header">
        <h2>{title}</h2>
        <Link to={link}>View all →</Link>
      </div>

      {error && <p className="page-status">Failed to load.</p>}
      {!error && !products && <p className="page-status">Loading…</p>}

      {products && (
        <div className="product-row">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  )
}

function Home() {
  return (
    <main className="page">
      <BannerBlock />
      <ProductBlock title="Best sellers" path="/bestsellers.php" link="/store" />
      <ProductBlock title="Top deals" path="/deals.php" link="/store?sort=price_asc" />
    </main>
  )
}

export default Home
