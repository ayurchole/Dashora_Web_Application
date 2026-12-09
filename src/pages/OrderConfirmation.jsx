import { Link, Navigate } from 'react-router-dom'
import { ArrowRight, Check, Clock3, MapPin } from 'lucide-react'
import { imageUrl } from '../data/products'

export default function OrderConfirmation() {
  let order
  try {
    order = JSON.parse(sessionStorage.getItem('dashora-last-order') || 'null')
  } catch {
    order = null
  }
  if (order === null) return <Navigate to="/" replace />

  return (
    <main className="confirmation-page section-wrap">
      <div className="confirmation-card">
        <div className="success-icon"><Check size={31} /></div>
        <span className="section-kicker">THAT'S A WRAP</span>
        <h1>Nice one, {order.name}!</h1>
        <p className="confirmation-intro">Your demo order is in. In the real Dashora world, your neighbourhood picks would be on their way.</p>
        <div className="order-id"><span>DEMO ORDER ID</span><strong>{order.id}</strong></div>
        <div className="confirmation-timeline"><div><span><Check size={14} /></span><p><strong>Order placed</strong><small>Just now · demo only</small></p></div><div><span><Clock3 size={14} /></span><p><strong>Estimated delivery</strong><small>About 10 minutes</small></p></div><div><span><MapPin size={14} /></span><p><strong>Delivering to</strong><small>{order.address}</small></p></div></div>
        <div className="confirmed-items"><h2>Your picks</h2>{order.items.map((item) => <div key={item.id}><img src={imageUrl(item.image, 140)} alt="" /><span>{item.name}<small>Qty {item.quantity}</small></span><strong>₹{item.price * item.quantity}</strong></div>)}<p className="confirmed-total"><span>Demo total</span><strong>₹{order.total}</strong></p></div>
        <div className="demo-banner">This was a demo checkout. No payment was collected and no delivery has been scheduled.</div>
        <Link className="button button-dark confirmation-cta" to="/">Back to the good stuff <ArrowRight size={16} /></Link>
      </div>
    </main>
  )
}
