import { Link } from 'react-router-dom'
import { formatPrice, showPlaceholder } from '../api.ts'
import { useCart } from '../cart.tsx'

function Cart() {
  const { items, total, setQuantity, remove } = useCart()

  return (
    <main className="page page-narrow">
      <h1 className="page-title">Cart</h1>

      {items.length === 0 ? (
        <div className="empty-state">
          <p>Your cart is empty.</p>
          <Link to="/store" className="button">
            Go to store
          </Link>
        </div>
      ) : (
        <>
          <ul className="cart-list">
            {items.map((item) => (
              <li key={item.offerId} className="cart-item">
                <img src={item.image} alt="" onError={showPlaceholder} />
                <div className="cart-item-info">
                  <Link to={`/product/${item.productId}`}>{item.name}</Link>
                  <span>
                    {item.platform} · sold by {item.seller}
                  </span>
                </div>

                <div className="quantity">
                  <button type="button" onClick={() => setQuantity(item.offerId, item.quantity - 1)} aria-label="Decrease">
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => setQuantity(item.offerId, item.quantity + 1)} aria-label="Increase">
                    +
                  </button>
                </div>

                <strong className="cart-item-price">{formatPrice.format(item.price * item.quantity)}</strong>

                <button type="button" className="link-button" onClick={() => remove(item.offerId)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <div className="cart-summary">
            <span>Total:</span>
            <strong>{formatPrice.format(total)}</strong>
            <Link to="/checkout" className="button button-large">
              Proceed to checkout
            </Link>
          </div>
        </>
      )}
    </main>
  )
}

export default Cart
