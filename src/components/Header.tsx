import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { api, formatPrice, showPlaceholder } from '../api.ts'
import { useAuth } from '../auth.tsx'
import { useCart } from '../cart.tsx'

type Suggestion = {
  id: number
  name: string
  platform: string
  image: string
  price: number
  fuzzy?: boolean
}

function Header() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [open, setOpen] = useState(false)
  const searchRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    const text = query.trim()
    if (text.length < 2) return

    const timer = setTimeout(() => {
      api<Suggestion[]>(`/products.php?q=${encodeURIComponent(text)}`)
        .then((data) => setSuggestions(data.slice(0, 5)))
        .catch(() => setSuggestions([]))
    }, 250)

    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setOpen(false)
    navigate(`/store?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">
          <span className="logo-mark">L</span>
          Lootly
        </Link>

        <nav className="header-nav">
          <NavLink to="/store">Store</NavLink>
        </nav>

        <form className="header-search" onSubmit={handleSubmit} ref={searchRef}>
          <input
            type="search"
            placeholder="Search for games..."
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
            aria-label="Search"
          />

          {open && query.trim().length >= 2 && (
            <div className="search-dropdown">
              {suggestions.length === 0 && <p className="search-empty">No results</p>}

              {suggestions.length > 0 && suggestions.every((item) => item.fuzzy) && (
                <p className="search-hint">Showing closest matches</p>
              )}

              {suggestions.map((item) => (
                <Link
                  key={item.id}
                  to={`/product/${item.id}`}
                  className="search-item"
                  onClick={() => setOpen(false)}
                >
                  <img src={item.image} alt="" onError={showPlaceholder} />
                  <span className="search-item-name">
                    {item.name}
                    <small>{item.platform}</small>
                  </span>
                  <strong>{formatPrice.format(item.price)}</strong>
                </Link>
              ))}

              {suggestions.length > 0 && (
                <button type="submit" className="search-all">
                  All results
                </button>
              )}
            </div>
          )}
        </form>

        <div className="header-actions">
          <Link to="/cart" className="cart-link" aria-label="Cart">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                fill="currentColor"
                d="M7 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1 1 0 0 0 20 4H5.21l-.94-2H1zm16 16c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
              />
            </svg>
            {count > 0 && <span className="cart-count">{count}</span>}
          </Link>

          {user ? (
            <div className="user-menu">
              <Link to="/orders">Orders</Link>
              <span className="user-name">{user.name}</span>
              <button type="button" className="link-button" onClick={() => void logout()}>
                Log out
              </button>
            </div>
          ) : (
            <div className="user-menu">
              <Link to="/login">Log in</Link>
              <Link to="/register" className="button button-small">
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
