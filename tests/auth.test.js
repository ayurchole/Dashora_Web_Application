import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import request from 'supertest'
import { createApp } from '../server/app.js'

const dataDirectories = []

function createTestApp() {
  const dataDirectory = mkdtempSync(join(tmpdir(), 'dashora-userauth-'))
  dataDirectories.push(dataDirectory)
  return { app: createApp({ dataDirectory, passwordRounds: 10 }), dataDirectory }
}

after(() => dataDirectories.forEach((directory) => rmSync(directory, { recursive: true, force: true })))

test('registration stores a hash, creates an httpOnly session, and protects profile access', async () => {
  const { app, dataDirectory } = createTestApp()
  const agent = request.agent(app)
  const registration = await agent.post('/api/auth/register').send({
    name: '  Aanya Sharma ',
    email: 'AANYA@example.com',
    phone: '+91 9876543210',
    password: 'correct-horse-42',
  })

  assert.equal(registration.status, 201)
  assert.equal(registration.body.user.name, 'Aanya Sharma')
  assert.equal(registration.body.user.email, 'aanya@example.com')
  assert.equal(registration.body.user.phone, '9876543210')
  assert.equal(registration.body.user.passwordHash, undefined)
  assert.match(registration.headers['set-cookie'][0], /HttpOnly/)
  assert.match(registration.headers['set-cookie'][0], /SameSite=Lax/)

  const storedUser = JSON.parse(readFileSync(join(dataDirectory, 'users.json'), 'utf8'))[0]
  assert.notEqual(storedUser.passwordHash, 'correct-horse-42')
  assert.match(storedUser.passwordHash, /^\$2[aby]\$/)

  const profile = await agent.get('/api/auth/me')
  assert.equal(profile.status, 200)
  assert.equal(profile.body.user.id, registration.body.user.id)

  const updated = await agent.patch('/api/auth/profile').send({
    name: 'Aanya S.',
    phone: '9123456789',
  })
  assert.equal(updated.status, 200)
  assert.equal(updated.body.user.name, 'Aanya S.')
  assert.equal(updated.body.user.phone, '9123456789')

  const logout = await agent.post('/api/auth/logout')
  assert.equal(logout.status, 204)
  assert.equal((await agent.get('/api/auth/me')).body.user, null)
  assert.equal((await agent.patch('/api/auth/profile').send({ name: 'Aanya S.', phone: '' })).status, 401)
})

test('rejects duplicate registrations and invalid credentials; password changes rotate sessions', async () => {
  const { app } = createTestApp()
  const originalPassword = 'correct-horse-42'
  const registration = await request(app).post('/api/auth/register').send({
    name: 'Aanya Sharma',
    email: 'aanya@example.com',
    phone: '',
    password: originalPassword,
  })
  assert.equal(registration.status, 201)
  const duplicate = await request(app).post('/api/auth/register').send({
    name: 'Aanya Sharma',
    email: 'AANYA@example.com',
    phone: '',
    password: originalPassword,
  })
  assert.equal(duplicate.status, 409)

  const invalidLogin = await request(app).post('/api/auth/login').send({
    email: 'aanya@example.com',
    password: 'not-the-password',
  })
  assert.equal(invalidLogin.status, 401)
  assert.equal(invalidLogin.body.error, 'Email or password is incorrect.')

  const agent = request.agent(app)
  const login = await agent.post('/api/auth/login').send({
    email: 'aanya@example.com',
    password: originalPassword,
  })
  assert.equal(login.status, 200)
  const secondSession = request.agent(app)
  assert.equal((await secondSession.post('/api/auth/login').send({
    email: 'aanya@example.com',
    password: originalPassword,
  })).status, 200)

  const passwordChange = await agent.post('/api/auth/password').send({
    currentPassword: originalPassword,
    newPassword: 'new-password-678',
  })
  assert.equal(passwordChange.status, 200)
  assert.equal(passwordChange.body.user.email, 'aanya@example.com')
  assert.equal((await agent.get('/api/auth/me')).body.user.email, 'aanya@example.com')
  assert.equal((await secondSession.get('/api/auth/me')).body.user, null)

  await agent.post('/api/auth/logout')
  assert.equal((await request(app).post('/api/auth/login').send({
    email: 'aanya@example.com',
    password: originalPassword,
  })).status, 401)
  assert.equal((await request(app).post('/api/auth/login').send({
    email: 'aanya@example.com',
    password: 'new-password-678',
  })).status, 200)
})
