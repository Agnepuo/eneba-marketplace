import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, formatPrice } from '../api.ts'
import { useAuth } from '../auth.tsx'
import { useCart } from '../cart.tsx'

function Checkout() {
  const { user } = useAuth()
  const { items, total, clear } = useCart()
  const navigate = useNavigate()
  const [method, setMethod] = useState('card')
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState('')

  async function pay() {
    setPaying(true)
    setError('')

    const offerIds = items.flatMap((item) => Array(item.quantity).fill(item.offerId))

    try {
      await new Promise((resolve) => setTimeout(resolve, 1200))
      const result = await api<{ order_id: number }>('/checkout.php', {
        method: 'POST',
        body: { offer_ids: offerIds },
      })
      clear()
      navigate(`/orders/${result.order_id}?new=1`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed')
      setPaying(false)
    }
  }

  if (items.length === 0) {
    return (
      <main className="page page-narrow">
        <h1 className="page-title">Checkout</h1>
        <div className="empty-state">
          <p>Your cart is empty.</p>
          <Link to="/store" className="button">
            Go to store
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="page page-narrow">
      <h1 className="page-title">Checkout</h1>

      <div className="checkout-layout">
        <section className="panel">
          <h2 className="section-title">Payment method</h2>

          <label className="pay-option">
            <input type="radio" name="method" checked={method === 'card'} onChange={() => setMethod('card')} />
            Credit card
          </label>
          <label className="pay-option">
            <input type="radio" name="method" checked={method === 'paypal'} onChange={() => setMethod('paypal')} />
            PayPal
          </label>

          <p className="test-note">
            This is a test payment: no money is charged and your keys are generated instantly.
          </p>

          <p className="muted">Keys will be added to your account {user?.email}</p>
        </section>

        <section className="panel">
          <h2 className="section-title">Order summary</h2>
          <ul className="summary-list">
            {items.map((item) => (
              <li key={item.offerId}>
                <span>
                  {item.name} ({item.platform}) × {item.quantity}
                </span>
                <span>{formatPrice.format(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="summary-total">
            <span>Total</span>
            <strong>{formatPrice.format(total)}</strong>
          </div>

          {error && <p className="form-error">{error}</p>}

          <button type="button" className="button button-large button-full" onClick={() => void pay()} disabled={paying}>
            {paying ? 'Processing payment…' : `Pay ${formatPrice.format(total)}`}
          </button>
        </section>
      </div>
    </main>
  )
}

export default Checkout
