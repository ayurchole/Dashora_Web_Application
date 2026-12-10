const ORDER_STATUSES = new Set(['pending', 'processing', 'completed', 'cancelled'])

function bodyObject(body) {
  return body && typeof body === 'object' && !Array.isArray(body) ? body : {}
}

function validateProduct(body, partial = false) {
  const product = {}
  const fields = ['name', 'detail', 'category', 'price', 'originalPrice', 'image', 'stock']
  for (const field of fields) {
    if (Object.hasOwn(body, field)) product[field] = body[field]
  }
  if (!partial && fields.some((field) => !Object.hasOwn(product, field))) {
    return { error: 'Provide name, detail, category, price, originalPrice, image, and stock.' }
  }
  if (!partial || Object.hasOwn(product, 'name')) {
    if (typeof product.name !== 'string' || product.name.trim().length < 2 || product.name.trim().length > 120) {
      return { error: 'Product name must be between 2 and 120 characters.' }
    }
    product.name = product.name.trim()
  }
  if (!partial || Object.hasOwn(product, 'detail')) {
    if (typeof product.detail !== 'string' || product.detail.trim().length > 180) {
      return { error: 'Product detail must be a string of at most 180 characters.' }
    }
    product.detail = product.detail.trim()
  }
  if (!partial || Object.hasOwn(product, 'category')) {
    if (typeof product.category !== 'string' || product.category.trim().length < 2 || product.category.trim().length > 60) {
      return { error: 'Product category must be between 2 and 60 characters.' }
    }
    product.category = product.category.trim()
  }
  if (!partial || Object.hasOwn(product, 'price')) {
    if (!Number.isFinite(product.price) || product.price <= 0 || product.price > 1000000) {
      return { error: 'Product price must be greater than zero and at most 1000000.' }
    }
  }
  if (!partial || Object.hasOwn(product, 'originalPrice')) {
    if (product.originalPrice !== null && product.originalPrice !== '' && product.originalPrice !== undefined) {
      if (!Number.isFinite(product.originalPrice) || product.originalPrice < product.price || product.originalPrice > 1000000) {
        return { error: 'Original price must be at least the product price.' }
      }
    } else {
      product.originalPrice = null
    }
  }
  if (!partial || Object.hasOwn(product, 'image')) {
    if (typeof product.image !== 'string' || !/^[a-zA-Z0-9_-]{1,120}$/.test(product.image)) {
      return { error: 'Provide a valid product image identifier.' }
    }
  }
  if (!partial || Object.hasOwn(product, 'stock')) {
    if (!Number.isInteger(product.stock) || product.stock < 0 || product.stock > 1000000) {
      return { error: 'Inventory must be a whole number from 0 to 1000000.' }
    }
  }
  return { product }
}

function validCustomer(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const phone = typeof body.phone === 'string' ? body.phone.replace(/\D/g, '') : ''
  const address = typeof body.address === 'string' ? body.address.trim() : ''
  const instructions = typeof body.instructions === 'string' ? body.instructions.trim().slice(0, 300) : ''
  if (name.length < 2 || name.length > 80) return { error: 'Name must be between 2 and 80 characters.' }
  if (!/^[6-9]\d{9}$/.test(phone)) return { error: 'Enter a valid 10-digit Indian mobile number.' }
  if (address.length < 8 || address.length > 500) return { error: 'Address must be between 8 and 500 characters.' }
  return { customer: { name, phone, address, instructions } }
}

export function registerCommerceRoutes(app, { requireUser, requireAdmin, store }) {
  app.get('/api/products', (request, response) => {
    const { search = '', category = '' } = request.query
    if (typeof search !== 'string' || typeof category !== 'string') {
      return response.status(400).json({ error: 'Search and category must be single values.' })
    }
    return response.json({ products: store.listProducts({ search, category }) })
  })

  app.get('/api/products/:id', (request, response) => {
    const product = store.getProduct(request.params.id)
    if (!product) return response.status(404).json({ error: 'Product not found.' })
    return response.json({ product })
  })

  app.post('/api/orders', (request, response) => {
    const body = bodyObject(request.body)
    const customer = validCustomer(body.customer ?? body)
    if (customer.error) return response.status(400).json({ error: customer.error })
    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 50) {
      return response.status(400).json({ error: 'An order must contain between 1 and 50 product lines.' })
    }
    const items = []
    const productIds = new Set()
    for (const item of body.items) {
      if (!item || (typeof item.id !== 'string' && !Number.isInteger(item.id))
        || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99
        || productIds.has(String(item.id))) {
        return response.status(400).json({ error: 'Each order line needs a unique product id and quantity from 1 to 99.' })
      }
      productIds.add(String(item.id))
      items.push({ id: item.id, quantity: item.quantity })
    }
    const result = store.createOrder({ customer: customer.customer, items })
    if (!result.order) {
      return response.status(409).json({ error: `Unavailable inventory for: ${result.unavailable.join(', ')}.` })
    }
    return response.status(201).json({ order: result.order })
  })

  app.post('/api/admin/products', requireUser, requireAdmin, (request, response) => {
    const result = validateProduct(bodyObject(request.body))
    if (result.error) return response.status(400).json({ error: result.error })
    return response.status(201).json({ product: store.createProduct(result.product) })
  })

  app.patch('/api/admin/products/:id', requireUser, requireAdmin, (request, response) => {
    const result = validateProduct(bodyObject(request.body), true)
    if (result.error) return response.status(400).json({ error: result.error })
    if (!Object.keys(result.product).length) return response.status(400).json({ error: 'Provide at least one product field to update.' })
    const currentProduct = store.getProduct(request.params.id)
    if (!currentProduct) return response.status(404).json({ error: 'Product not found.' })
    const completeProduct = validateProduct({ ...currentProduct, ...result.product })
    if (completeProduct.error) return response.status(400).json({ error: completeProduct.error })
    const product = store.updateProduct(request.params.id, result.product)
    if (!product) return response.status(404).json({ error: 'Product not found.' })
    return response.json({ product })
  })

  app.patch('/api/admin/products/:id/inventory', requireUser, requireAdmin, (request, response) => {
    const { stock } = bodyObject(request.body)
    if (!Number.isInteger(stock) || stock < 0 || stock > 1000000) {
      return response.status(400).json({ error: 'Inventory must be a whole number from 0 to 1000000.' })
    }
    const product = store.updateProduct(request.params.id, { stock })
    if (!product) return response.status(404).json({ error: 'Product not found.' })
    return response.json({ product })
  })

  app.delete('/api/admin/products/:id', requireUser, requireAdmin, (request, response) => {
    if (!store.deleteProduct(request.params.id)) return response.status(404).json({ error: 'Product not found.' })
    return response.status(204).end()
  })

  app.get('/api/admin/orders', requireUser, requireAdmin, (_request, response) => {
    return response.json({ orders: store.listOrders() })
  })

  app.patch('/api/admin/orders/:id', requireUser, requireAdmin, (request, response) => {
    const { status } = bodyObject(request.body)
    if (!ORDER_STATUSES.has(status)) {
      return response.status(400).json({ error: 'Status must be pending, processing, completed, or cancelled.' })
    }
    const result = store.updateOrderStatus(request.params.id, status)
    if (result.conflict) return response.status(409).json({ error: 'Completed or cancelled orders cannot be changed.' })
    if (!result.order) return response.status(404).json({ error: 'Order not found.' })
    return response.json({ order: result.order })
  })
}
