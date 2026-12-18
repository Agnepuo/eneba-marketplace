import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth.tsx'
import { CartProvider } from './cart.tsx'
import Header from './components/Header.tsx'
import RequireAuth from './components/RequireAuth.tsx'
import AuthPage from './pages/AuthPage.tsx'
import Cart from './pages/Cart.tsx'
import Catalog from './pages/Catalog.tsx'
import Checkout from './pages/Checkout.tsx'
import Home from './pages/Home.tsx'
import Orders from './pages/Orders.tsx'
import ProductPage from './pages/ProductPage.tsx'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Header />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/store" element={<Catalog />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route
              path="/checkout"
              element={
                <RequireAuth>
                  <Checkout />
                </RequireAuth>
              }
            />
            <Route
              path="/orders"
              element={
                <RequireAuth>
                  <Orders />
                </RequireAuth>
              }
            />
            <Route
              path="/orders/:id"
              element={
                <RequireAuth>
                  <Orders />
                </RequireAuth>
              }
            />
            <Route path="*" element={<p className="page-status">Page not found.</p>} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
