import { Link } from 'react-router-dom'
import { formatPrice, showPlaceholder } from '../api.ts'

export type ProductSummary = {
  id: number
  name: string
  platform: string
  region: string
  image: string
  price: number
  old_price?: number
  fuzzy?: boolean
}

function ProductCard({ product }: { product: ProductSummary }) {
  const discount =
    product.old_price && product.old_price > product.price
      ? Math.round((1 - product.price / product.old_price) * 100)
      : 0

  return (
    <Link to={`/product/${product.id}`} className="product-card">
      <div className="product-card-image">
        <img src={product.image} alt={product.name} loading="lazy" onError={showPlaceholder} />
        {discount > 0 && <span className="discount-badge">-{discount}%</span>}
      </div>

      <div className="product-card-body">
        <h3>{product.name}</h3>
        <p className="product-meta">
          {product.platform} · {product.region}
        </p>
        <div className="product-card-price">
          <span className="price-label">From</span>
          {discount > 0 && <s>{formatPrice.format(product.old_price!)}</s>}
          <strong>{formatPrice.format(product.price)}</strong>
        </div>
      </div>
    </Link>
  )
}

export default ProductCard
