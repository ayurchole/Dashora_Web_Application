import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import request from 'supertest'
import { createApp } from '../server/app.js'

const dataDirectories = []

function createTestApp() {
  const dataDirectory = mkdtempSync(join(tmpdir(), 'dashora-commerce-'))
  dataDirectories.push(dataDirectory)
  const adminUserIds = new Set()
  return { app: createApp({ dataDirectory, passwordRounds: 4, adminUserIds }), adminUserIds }
}

async function register(agent, email) {
  return agent.post('/api/auth/register').send({
    name: 'Dashora User',
    email,
    phone: '',
    password: 'secure-password-123',
  })
}

after(() => dataDirectories.forEach((directory) => rmSync(directory, { recursive: true, force: true })))

test('catalogue and inventory APIs require admin access for changes', async () => {
  const { app, adminUserIds } = createTestApp()
  const admin = request.agent(app)
  const user = request.agent(app)
  const registration = await register(admin, 'admin@example.com')
  assert.equal(registration.status, 201)
  assert.equal(registration.body.user.isAdmin, false)
  adminUserIds.add(registration.body.user.id)
  assert.equal((await admin.get('/api/auth/me')).body.user.isAdmin, true)
  assert.equal((await register(user, 'customer@example.com')).status, 201)

  const catalogue = await user.get('/api/products?category=Fruits')
  assert.equal(catalogue.status, 200)
  assert.equal(catalogue.body.products.length, 3)
  assert.equal(catalogue.body.products[0].stock, 20)
  assert.equal((await user.get('/api/admin/orders')).status, 403)
  assert.equal((await request(app).post('/api/admin/products').send({})).status, 401)

  const created = await admin.post('/api/admin/products').send({
    name: 'Local Honey',
    detail: '250 g jar',
    category: 'Pantry',
    price: 180,
    originalPrice: null,
    image: 'photo-12345',
    stock: 12,
  })
  assert.equal(created.status, 201)
  assert.equal(created.body.product.stock, 12)

  const invalidInventory = await admin.patch(`/api/admin/products/${created.body.product.id}/inventory`).send({ stock: -1 })
  assert.equal(invalidInventory.status, 400)
  assert.equal((await user.patch(`/api/admin/products/${created.body.product.id}/inventory`).send({ stock: 6 })).status, 403)

  const invalidPrice = await admin.patch(`/api/admin/products/${created.body.product.id}`).send({ price: 200, originalPrice: 190 })
  assert.equal(invalidPrice.status, 400)
  const updated = await admin.patch(`/api/admin/products/${created.body.product.id}`).send({ price: 160, originalPrice: 200 })
  assert.equal(updated.status, 200)
  assert.equal(updated.body.product.price, 160)

  assert.equal((await admin.delete(`/api/admin/products/${created.body.product.id}`)).status, 204)
  assert.equal((await user.get(`/api/products/${created.body.product.id}`)).status, 404)
})

test('orders use catalogue prices, enforce stock, and restock when cancelled', async () => {
  const { app, adminUserIds } = createTestApp()
  const admin = request.agent(app)
  const adminRegistration = await register(admin, 'admin@example.com')
  adminUserIds.add(adminRegistration.body.user.id)
  const customer = request.agent(app)
  assert.equal((await register(customer, 'customer@example.com')).status, 201)

  assert.equal((await admin.patch('/api/admin/products/1/inventory').send({ stock: 2 })).status, 200)
  const orderResponse = await customer.post('/api/orders').send({
    customer: {
      name: 'Aanya Sharma',
      phone: '9876543210',
      address: '12 Green Street, Bengaluru',
    },
    items: [{ id: 1, quantity: 2, price: 1 }],
  })
  assert.equal(orderResponse.status, 201)
  assert.equal(orderResponse.body.order.status, 'pending')
  assert.equal(orderResponse.body.order.subtotal, 84)
  assert.equal(orderResponse.body.order.total, 109)
  assert.equal(orderResponse.body.order.items[0].price, 42)
  assert.equal((await request(app).get('/api/products/1')).body.product.stock, 0)

  const unavailable = await customer.post('/api/orders').send({
    customer: { name: 'Aanya Sharma', phone: '9876543210', address: '12 Green Street, Bengaluru' },
    items: [{ id: 1, quantity: 1 }],
  })
  assert.equal(unavailable.status, 409)

  const orders = await admin.get('/api/admin/orders')
  assert.equal(orders.status, 200)
  assert.equal(orders.body.orders.length, 1)
  const cancelled = await admin.patch(`/api/admin/orders/${orderResponse.body.order.id}`).send({ status: 'cancelled' })
  assert.equal(cancelled.status, 200)
  assert.equal((await request(app).get('/api/products/1')).body.product.stock, 2)

  const cancelledAgain = await admin.patch(`/api/admin/orders/${orderResponse.body.order.id}`).send({ status: 'processing' })
  assert.equal(cancelledAgain.status, 409)
})
