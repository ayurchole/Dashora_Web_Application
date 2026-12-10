import { useCallback, useEffect, useState } from 'react'
import { ClipboardList, Package, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { commerceRequest } from '../api/commerce'
import './AdminDashboard.css'

const emptyProduct = {
  name: '',
  detail: '',
  category: '',
  price: '',
  originalPrice: '',
  image: '',
  stock: '',
}

const money = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`

export default function AdminDashboard() {
  const [section, setSection] = useState('catalogue')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [productForm, setProductForm] = useState(emptyProduct)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const loadData = useCallback(async () => {
    try {
      const result = await commerceRequest(section === 'catalogue' ? 'products' : 'admin/orders')
      setError('')
      if (section === 'catalogue') setProducts(result.products)
      else setOrders(result.orders)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [section])

  useEffect(() => {
    let active = true
    commerceRequest(section === 'catalogue' ? 'products' : 'admin/orders')
      .then((result) => {
        if (!active) return
        setError('')
        if (section === 'catalogue') setProducts(result.products)
        else setOrders(result.orders)
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [section])

  const updateForm = (event) => {
    const { name, value } = event.target
    setProductForm((current) => ({ ...current, [name]: value }))
  }

  const submitProduct = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    const body = {
      ...productForm,
      price: Number(productForm.price),
      originalPrice: productForm.originalPrice === '' ? null : Number(productForm.originalPrice),
      stock: Number(productForm.stock),
    }
    try {
      await commerceRequest(editingId ? `admin/products/${editingId}` : 'admin/products', {
        method: editingId ? 'PATCH' : 'POST',
        body,
      })
      setProductForm(emptyProduct)
      setEditingId(null)
      setNotice(editingId ? 'Product updated.' : 'Product added to the catalogue.')
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  const startEditing = (product) => {
    setEditingId(product.id)
    setProductForm({
      name: product.name,
      detail: product.detail,
      category: product.category,
      price: String(product.price),
      originalPrice: product.originalPrice == null ? '' : String(product.originalPrice),
      image: product.image,
      stock: String(product.stock),
    })
    setError('')
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const deleteProduct = async (product) => {
    if (!window.confirm(`Remove ${product.name} from the catalogue?`)) return
    setError('')
    setNotice('')
    try {
      await commerceRequest(`admin/products/${product.id}`, { method: 'DELETE' })
      setNotice(`${product.name} removed from the catalogue.`)
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const updateOrderStatus = async (orderId, status) => {
    setError('')
    setNotice('')
    try {
      await commerceRequest(`admin/orders/${orderId}`, { method: 'PATCH', body: { status } })
      setNotice('Order status updated.')
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const refreshData = () => {
    setLoading(true)
    loadData()
  }

  return (
    <main className="admin-page">
      <div className="admin-heading">
        <div><span className="section-kicker">DASHORA OPERATIONS</span><h1>Admin dashboard</h1><p>Keep the catalogue fresh and orders moving.</p></div>
        <button className="admin-refresh" onClick={refreshData} disabled={loading}><RefreshCw size={16} /> Refresh</button>
      </div>
      <nav className="admin-tabs" aria-label="Admin sections">
        <button className={section === 'catalogue' ? 'active' : ''} onClick={() => { setLoading(true); setSection('catalogue') }}><Package size={17} /> Catalogue & inventory</button>
        <button className={section === 'orders' ? 'active' : ''} onClick={() => { setLoading(true); setSection('orders') }}><ClipboardList size={17} /> Order management</button>
      </nav>

      {error && <div className="admin-message error" role="alert">{error}</div>}
      {notice && <div className="admin-message success" role="status">{notice}</div>}
      {loading ? <div className="admin-loading" aria-live="polite">Loading {section}…</div> : section === 'catalogue' ? (
        <div className="admin-catalogue-layout">
          <section className="admin-panel admin-product-form">
            <div className="admin-panel-heading"><h2>{editingId ? 'Edit product' : 'Add a product'}</h2><p>Catalogue details and starting inventory.</p></div>
            <form onSubmit={submitProduct}>
              <label>Product name<input name="name" value={productForm.name} onChange={updateForm} required minLength={2} maxLength={120} /></label>
              <label>Short description<input name="detail" value={productForm.detail} onChange={updateForm} maxLength={180} /></label>
              <label>Category<input name="category" value={productForm.category} onChange={updateForm} required minLength={2} maxLength={60} /></label>
              <div className="admin-form-row">
                <label>Price (₹)<input name="price" type="number" min="0.01" step="0.01" value={productForm.price} onChange={updateForm} required /></label>
                <label>Original price (₹)<input name="originalPrice" type="number" min="0" step="0.01" value={productForm.originalPrice} onChange={updateForm} /></label>
              </div>
              <div className="admin-form-row">
                <label>Image ID<input name="image" value={productForm.image} onChange={updateForm} placeholder="photo-..." required /></label>
                <label>Stock<input name="stock" type="number" min="0" step="1" value={productForm.stock} onChange={updateForm} required /></label>
              </div>
              <div className="admin-form-actions">
                <button className="button button-dark" type="submit" disabled={saving}>{saving ? 'Saving…' : <><Plus size={16} /> {editingId ? 'Save changes' : 'Add product'}</>}</button>
                {editingId && <button className="admin-cancel" type="button" onClick={() => { setEditingId(null); setProductForm(emptyProduct) }}>Cancel edit</button>}
              </div>
            </form>
          </section>
          <section className="admin-panel">
            <div className="admin-panel-heading"><h2>Catalogue <span className="admin-count">{products.length}</span></h2><p>Products shown in the customer storefront.</p></div>
            <div className="admin-product-list">
              {products.map((product) => (
                <article className="admin-product-row" key={product.id}>
                  <div className="admin-product-info"><strong>{product.name}</strong><span>{product.category} · {money(product.price)}</span><small>{product.stock} in stock</small></div>
                  <div className="admin-row-actions">
                    <button className="admin-icon-action" onClick={() => startEditing(product)} aria-label={`Edit ${product.name}`}><Pencil size={16} /></button>
                    <button className="admin-icon-action danger" onClick={() => deleteProduct(product)} aria-label={`Delete ${product.name}`}><Trash2 size={16} /></button>
                  </div>
                </article>
              ))}
              {!products.length && <p className="admin-empty">No products in the catalogue yet.</p>}
            </div>
          </section>
        </div>
      ) : (
        <section className="admin-panel admin-orders-panel">
          <div className="admin-panel-heading"><h2>Orders <span className="admin-count">{orders.length}</span></h2><p>Review demo checkout orders and update their status.</p></div>
          <div className="admin-orders-list">
            {orders.map((order) => (
              <article className="admin-order-card" key={order.id}>
                <div className="admin-order-top">
                  <div><strong>{order.id}</strong><span>{new Date(order.placedAt).toLocaleString()}</span></div>
                  <label className="admin-status-label">Status
                    <select value={order.status} disabled={order.status === 'completed' || order.status === 'cancelled'} onChange={(event) => updateOrderStatus(order.id, event.target.value)}>
                      {['pending', 'processing', 'completed', 'cancelled'].map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </label>
                </div>
                <div className="admin-order-customer"><strong>{order.customer.name}</strong><span>{order.customer.phone}</span><p>{order.customer.address}</p>{order.customer.instructions && <small>Note: {order.customer.instructions}</small>}</div>
                <div className="admin-order-items">{order.items.map((item) => <div key={item.id}><span>{item.name} × {item.quantity}</span><strong>{money(item.price * item.quantity)}</strong></div>)}</div>
                <div className="admin-order-total"><span>{order.items.reduce((total, item) => total + item.quantity, 0)} items · delivery {order.delivery ? money(order.delivery) : 'free'}</span><strong>{money(order.total)}</strong></div>
              </article>
            ))}
            {!orders.length && <p className="admin-empty">No orders have been placed yet.</p>}
          </div>
        </section>
      )}
    </main>
  )
}
