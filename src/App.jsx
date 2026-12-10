import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider'
import { CartProvider } from './context/CartProvider'
import { useAuth } from './hooks/useAuth'
import Header from './components/Header'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import Home from './pages/Home'
import Checkout from './pages/Checkout'
import OrderConfirmation from './pages/OrderConfirmation'
import SignIn from './pages/SignIn'
import Register from './pages/Register'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'
import './App.css'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <main className="auth-loading" aria-live="polite">Checking your account…</main>
  if (!user) return <Navigate to="/signin" state={{ from: location }} replace />
  return children
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <main className="auth-loading" aria-live="polite">Checking your account…</main>
  if (!user) return <Navigate to="/signin" state={{ from: location }} replace />
  if (!user.isAdmin) return <Navigate to="/" replace />
  return children
}

function Storefront() {
  const [cartOpen, setCartOpen] = useState(false)
  const { connectionError, dismissConnectionError } = useAuth()

  return (
    <>
      <Header onOpenCart={() => setCartOpen(true)} />
      {connectionError && <div className="auth-service-alert" role="alert"><span>Account services are unavailable: {connectionError}</span><button onClick={dismissConnectionError} aria-label="Dismiss account service message">×</button></div>}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmation" element={<OrderConfirmation />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <CartProvider>
          <Storefront />
        </CartProvider>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
