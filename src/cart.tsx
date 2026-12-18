import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type CartItem = {
  offerId: number
  productId: number
  name: string
  image: string
  platform: string
  seller: string
  price: number
  quantity: number
}

type CartContextValue = {
  items: CartItem[]
  count: number
  total: number
  add: (item: Omit<CartItem, 'quantity'>) => void
  setQuantity: (offerId: number, quantity: number) => void
  remove: (offerId: number) => void
  clear: () => void
}

const CART_KEY = 'cart'

function loadCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(CART_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart)

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items))
    } catch {
    }
  }, [items])

  function add(item: Omit<CartItem, 'quantity'>) {
    setItems((current) => {
      const existing = current.find((cartItem) => cartItem.offerId === item.offerId)
      if (existing) {
        return current.map((cartItem) =>
          cartItem.offerId === item.offerId ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem,
        )
      }
      return [...current, { ...item, quantity: 1 }]
    })
  }

  function setQuantity(offerId: number, quantity: number) {
    if (quantity < 1) {
      remove(offerId)
      return
    }
    setItems((current) =>
      current.map((cartItem) => (cartItem.offerId === offerId ? { ...cartItem, quantity: Math.min(quantity, 10) } : cartItem)),
    )
  }

  function remove(offerId: number) {
    setItems((current) => current.filter((cartItem) => cartItem.offerId !== offerId))
  }

  function clear() {
    setItems([])
  }

  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <CartContext.Provider value={{ items, count, total, add, setQuantity, remove, clear }}>
      {children}
    </CartContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
