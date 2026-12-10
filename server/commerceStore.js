import { randomBytes, randomUUID } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { products as initialProducts } from '../src/data/products.js'

const INITIAL_STOCK = 20
const DELIVERY_THRESHOLD = 499
const DELIVERY_FEE = 25

export function createCommerceStore(directory) {
  const productsPath = join(directory, 'products.json')
  const ordersPath = join(directory, 'orders.json')

  function readList(filePath, seed) {
    try {
      return JSON.parse(readFileSync(filePath, 'utf8'))
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
      return seed
    }
  }

  function writeList(filePath, list) {
    mkdirSync(directory, { recursive: true, mode: 0o700 })
    const temporaryPath = `${filePath}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`
    writeFileSync(temporaryPath, JSON.stringify(list, null, 2), { mode: 0o600 })
    try {
      renameSync(temporaryPath, filePath)
    } catch (error) {
      unlinkSync(temporaryPath)
      throw error
    }
  }

  function readProducts() {
    const seed = initialProducts.map((product) => ({ ...product, stock: INITIAL_STOCK }))
    return readList(productsPath, seed)
  }

  function saveProducts(products) {
    writeList(productsPath, products)
  }

  function saveOrders(orders) {
    writeList(ordersPath, orders)
  }

  return {
    listProducts({ search = '', category = '' } = {}) {
      const normalizedSearch = search.trim().toLowerCase()
      return readProducts().filter((product) => {
        const matchesSearch = !normalizedSearch
          || `${product.name} ${product.detail} ${product.category}`.toLowerCase().includes(normalizedSearch)
        return matchesSearch && (!category || product.category === category)
      })
    },
    getProduct(id) {
      return readProducts().find((product) => String(product.id) === String(id)) || null
    },
    createProduct(product) {
      const products = readProducts()
      const savedProduct = { id: randomUUID(), ...product }
      saveProducts([...products, savedProduct])
      return savedProduct
    },
    updateProduct(id, changes) {
      const products = readProducts()
      const index = products.findIndex((product) => String(product.id) === String(id))
      if (index === -1) return null
      products[index] = { ...products[index], ...changes }
      saveProducts(products)
      return products[index]
    },
    deleteProduct(id) {
      const products = readProducts()
      const remaining = products.filter((product) => String(product.id) !== String(id))
      if (remaining.length === products.length) return false
      saveProducts(remaining)
      return true
    },
    createOrder({ customer, items }) {
      const products = readProducts()
      const unavailable = []
      const orderItems = []
      let subtotal = 0

      for (const requestedItem of items) {
        const product = products.find((entry) => String(entry.id) === String(requestedItem.id))
        if (!product || product.stock < requestedItem.quantity) {
          unavailable.push(product?.name || 'A selected product')
          continue
        }
        orderItems.push({
          id: product.id,
          name: product.name,
          detail: product.detail,
          image: product.image,
          price: product.price,
          quantity: requestedItem.quantity,
        })
        subtotal += product.price * requestedItem.quantity
      }

      if (unavailable.length) return { order: null, unavailable }

      for (const requestedItem of items) {
        const product = products.find((entry) => String(entry.id) === String(requestedItem.id))
        product.stock -= requestedItem.quantity
      }

      const now = new Date().toISOString()
      const order = {
        id: `DA-${randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`,
        customer,
        items: orderItems,
        subtotal,
        delivery: subtotal >= DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE,
        total: subtotal + (subtotal >= DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE),
        status: 'pending',
        placedAt: now,
        updatedAt: now,
      }
      saveProducts(products)
      saveOrders([...readList(ordersPath, []), order])
      return { order, unavailable: [] }
    },
    listOrders() {
      return readList(ordersPath, []).sort((left, right) => right.placedAt.localeCompare(left.placedAt))
    },
    updateOrderStatus(id, status) {
      const orders = readList(ordersPath, [])
      const index = orders.findIndex((order) => order.id === id)
      if (index === -1) return { order: null, conflict: false }
      const order = orders[index]
      if (order.status === 'cancelled' || order.status === 'completed') {
        return { order: null, conflict: true }
      }
      if (status === 'cancelled' && order.status !== 'cancelled') {
        const products = readProducts()
        for (const item of order.items) {
          const product = products.find((entry) => String(entry.id) === String(item.id))
          if (product) product.stock += item.quantity
        }
        saveProducts(products)
      }
      const updatedOrder = { ...order, status, updatedAt: new Date().toISOString() }
      orders[index] = updatedOrder
      saveOrders(orders)
      return { order: updatedOrder, conflict: false }
    },
  }
}
