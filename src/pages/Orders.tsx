import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api, formatPrice, showPlaceholder } from '../api.ts'

type OrderItem = {
  id: number
  product_id: number
  name: string
  platform: string
  image: string
  seller: string
  price: number
  game_key: string
}

type Order = {
  id: number
  total: number
  created_at: string
  items: OrderItem[]
}

function KeyBox({ gameKey }: { gameKey: string }) {
  const [copied, setCopied] = useState(false)

  function copy() {
    navigator.clipboard
      ?.writeText(gameKey)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      })
      .catch(() => null)
  }

  return (
    <div className="key-box">
      <code>{gameKey}</code>
      <button type="button" className="link-button" onClick={copy}>
        {copied ? 'Copied ✓' : 'Copy'}
      </button>
    </div>
  )
}

function OrderCard({ order }: { order: Order }) {
  const date = new Date(order.created_at).toLocaleString('en-GB')

  return (
    <section className="panel order">
      <div className="order-header">
        <h2>Order #{order.id}</h2>
        <span className="muted">{date}</span>
        <strong>{formatPrice.format(order.total)}</strong>
      </div>

      <ul className="order-items">
        {order.items.map((item) => (
          <li key={item.id}>
            <img src={item.image} alt="" onError={showPlaceholder} />
            <div className="order-item-info">
              <Link to={`/product/${item.product_id}`}>{item.name}</Link>
              <span>
                {item.platform} · {item.seller} · {formatPrice.format(item.price)}
              </span>
            </div>
            <KeyBox gameKey={item.game_key} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function Orders() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const isNew = searchParams.get('new') === '1'
  const path = id ? `/orders.php?id=${id}` : '/orders.php'
  const [result, setResult] = useState<{ path: string; orders: Order[] | null; error: boolean } | null>(null)
  const current = result?.path === path ? result : null
  const orders = current?.orders ?? null
  const error = current?.error ?? false

  useEffect(() => {
    api<Order[]>(path)
      .then((data) => setResult({ path, orders: data, error: false }))
      .catch(() => setResult({ path, orders: null, error: true }))
  }, [path])

  return (
    <main className="page page-narrow">
      {isNew ? (
        <div className="success-banner">
          <h1>Thanks for your purchase! 🎉</h1>
          <p>Payment successful. Your game keys are below.</p>
        </div>
      ) : (
        <h1 className="page-title">{id ? `Order #${id}` : 'My orders'}</h1>
      )}

      {error && <p className="page-status" role="alert">Failed to load orders.</p>}
      {!error && orders === null && <p className="page-status">Loading…</p>}

      {orders?.length === 0 && (
        <div className="empty-state">
          <p>No orders yet.</p>
          <Link to="/store" className="button">
            Go to store
          </Link>
        </div>
      )}

      {orders?.map((order) => <OrderCard key={order.id} order={order} />)}

      {id && orders && orders.length > 0 && (
        <Link to="/orders" className="back-link">
          All my orders →
        </Link>
      )}
    </main>
  )
}

export default Orders
