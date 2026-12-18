import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, formatPrice, showPlaceholder } from '../api.ts'
import { useCart } from '../cart.tsx'

type Offer = {
  id: number
  seller: string
  rating: number
  price: number
  stock: number
}

type Product = {
  id: number
  name: string
  platform: string
  region: string
  image: string
  description: string
  genre: string
  release_year: number
  offers: Offer[]
}

function ProductPage() {
  const { id } = useParams()
  const { add } = useCart()
  const [result, setResult] = useState<{ id: string; product: Product | null; error: boolean } | null>(null)
  const current = result?.id === id ? result : null
  const product = current?.product ?? null
  const error = current?.error ?? false
  const [addedOffer, setAddedOffer] = useState<number | null>(null)

  useEffect(() => {
    if (!id) return
    api<Product>(`/product.php?id=${id}`)
      .then((data) => setResult({ id, product: data, error: false }))
      .catch(() => setResult({ id, product: null, error: true }))
  }, [id])

  function addToCart(offer: Offer) {
    if (!product) return
    add({
      offerId: offer.id,
      productId: product.id,
      name: product.name,
      image: product.image,
      platform: product.platform,
      seller: offer.seller,
      price: offer.price,
    })
    setAddedOffer(offer.id)
    setTimeout(() => setAddedOffer(null), 1500)
  }

  return (
    <main className="page">
      <Link to="/store" className="back-link">
        ← Back to store
      </Link>

      {error && <p className="page-status" role="alert">Product not found.</p>}
      {!error && product === null && <p className="page-status">Loading…</p>}

      {product && (
        <div className="product-layout">
          <img className="product-cover" src={product.image} alt={product.name} onError={showPlaceholder} />

          <div>
            <h1 className="product-title">{product.name}</h1>
            <div className="tags">
              <span>{product.platform}</span>
              <span>{product.region}</span>
              <span>{product.genre}</span>
              <span>{product.release_year}</span>
            </div>

            <p className="product-description">{product.description}</p>

            <h2 className="section-title">Offers ({product.offers.length})</h2>
            {product.offers.length === 0 && <p className="page-status">Out of stock. All keys have been sold.</p>}
            <ul className="offer-list">
              {product.offers.map((offer, index) => (
                <li key={offer.id} className="offer">
                  <div className="offer-seller">
                    <strong>
                      {offer.seller}
                      {index === 0 && <span className="badge">Lowest price</span>}
                    </strong>
                    <span>
                      ★ {offer.rating.toFixed(1)} seller rating · {offer.stock} {offer.stock === 1 ? 'key' : 'keys'} left
                    </span>
                  </div>
                  <div className="offer-price">{formatPrice.format(offer.price)}</div>
                  <button type="button" className="button" onClick={() => addToCart(offer)}>
                    {addedOffer === offer.id ? 'Added ✓' : 'Add to cart'}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </main>
  )
}

export default ProductPage
