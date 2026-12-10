import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Clock3 } from 'lucide-react'
import { useCart } from '../hooks/useCart'
import { imageUrl } from '../data/products'
import { commerceRequest } from '../api/commerce'

const feeFor = (subtotal) => subtotal >= 499 ? 0 : 25

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const total = subtotal + feeFor(subtotal)

  if (!items.length) return <Navigate to="/" replace />

  const placeOrder = async (event) => {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const phone = String(form.get('phone') || '').replace(/\D/g, '')
    const name = String(form.get('name') || '').trim()
    const address = String(form.get('address') || '').trim()
    if (name.length < 2 || address.length < 8) {
      setError('Enter your name and a complete delivery address.')
      return
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError('Enter a valid 10-digit Indian mobile number.')
      return
    }
    setSubmitting(true)
    try {
      const { order } = await commerceRequest('orders', {
        method: 'POST',
        body: {
          customer: { name, phone, address, instructions: String(form.get('instructions') || '') },
          items: items.map((item) => ({ id: item.id, quantity: item.quantity })),
        },
      })
      sessionStorage.setItem('dashora-last-order', JSON.stringify({
        ...order,
        name: order.customer.name,
        address: order.customer.address,
      }))
      clearCart()
      navigate('/order-confirmation')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="checkout-page section-wrap">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to shopping</Link>
      <div className="checkout-title"><span className="section-kicker">JUST ONE MORE THING</span><h1>Let's get the good stuff to you.</h1><p>Delivery in about 10 minutes · Demo checkout, no payment needed</p></div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={placeOrder}>
          <div className="form-section"><div className="form-step"><span>1</span><div><h2>Who’s home?</h2><p>We’ll use these details for your demo order.</p></div></div>
            <label>Full name<input name="name" autoComplete="name" placeholder="e.g. Aanya Sharma" required minLength={2} /></label>
            <label>Mobile number<div className="phone-input"><span>🇮🇳 +91</span><input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile number" maxLength={14} required /></div></label>
          </div>
          <div className="form-section"><div className="form-step"><span>2</span><div><h2>Where should we go?</h2><p>A little detail helps us find you fast.</p></div></div>
            <label>Delivery address<textarea name="address" autoComplete="street-address" rows="3" placeholder="House / flat, street, landmark, area" required minLength={8} /></label>
            <label>Delivery instructions <span className="optional">(optional)</span><input name="instructions" placeholder="Gate code, call on arrival..." /></label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-lime place-order-button" type="submit" disabled={submitting}>{submitting ? 'Placing order…' : <>Place demo order · ₹{total} <ArrowRight size={17} /></>}</button>
          <p className="checkout-disclaimer"><Check size={15} /> No payment required. This is a demo; nothing will be delivered.</p>
        </form>
        <aside className="order-summary">
          <div className="summary-header"><h2>Your basket</h2><span>{items.length} {items.length === 1 ? 'item' : 'items'}</span></div>
          <div className="checkout-items">{items.map((item) => <div key={item.id} className="checkout-item"><img src={imageUrl(item.image, 180)} alt="" /><span><strong>{item.name}</strong><small>{item.quantity} × ₹{item.price}</small></span><b>₹{item.quantity * item.price}</b></div>)}</div>
          <div className="checkout-totals"><p><span>Subtotal</span><strong>₹{subtotal}</strong></p><p><span>Delivery fee</span><strong>{feeFor(subtotal) ? `₹${feeFor(subtotal)}` : 'FREE'}</strong></p><p className="summary-total"><span>Total</span><strong>₹{total}</strong></p></div>
          <div className="delivery-estimate"><Clock3 size={18} /><span><strong>At your door in ~10 mins</strong><small>Fast, friendly, and fresh.</small></span></div>
        </aside>
      </div>
    </main>
  )
}
