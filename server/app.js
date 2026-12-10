import bcrypt from 'bcryptjs'
import { randomBytes } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import express from 'express'
import rateLimit from 'express-rate-limit'
import { createCommerceStore } from './commerceStore.js'
import { registerCommerceRoutes } from './commerceRoutes.js'
import { createUserStore, DuplicateEmailError } from './userStore.js'

const SESSION_COOKIE = 'dashora.sid'
const SESSION_LIFETIME = 7 * 24 * 60 * 60 * 1000
const DEFAULT_DATA_DIRECTORY = fileURLToPath(new URL('../.dashora-data/', import.meta.url))

function publicUser(user, isAdmin) {
  const { id, name, email, phone, createdAt, updatedAt } = user
  return { id, name, email, phone, createdAt, updatedAt, isAdmin: isAdmin(id) }
}

function bodyObject(body) {
  return body && typeof body === 'object' && !Array.isArray(body) ? body : {}
}

function readSessionCookie(request) {
  const prefix = `${SESSION_COOKIE}=`
  const cookie = request.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(prefix))
  return cookie?.slice(prefix.length) || ''
}

function setSessionCookie(response, token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  response.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_LIFETIME / 1000}${secure}`,
  )
}

function clearSessionCookie(response) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  response.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT${secure}`,
  )
}

function normalizedPhone(value) {
  if (value === undefined || value === null || value === '') return ''
  if (typeof value !== 'string') return null
  let digits = value.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  return /^[6-9]\d{9}$/.test(digits) ? digits : null
}

function passwordValidationError(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters long.'
  }
  if (Buffer.byteLength(password, 'utf8') > 72) {
    return 'Password must be no more than 72 bytes.'
  }
  return ''
}

function normalizedEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : ''
}

function validEmail(email) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
}

export function createApp({
  dataDirectory = process.env.DASHORA_DATA_DIR || DEFAULT_DATA_DIRECTORY,
  passwordRounds = 12,
  adminUserIds = process.env.DASHORA_ADMIN_USER_IDS || '',
} = {}) {
  const app = express()
  const userStore = createUserStore(dataDirectory)
  const commerceStore = createCommerceStore(dataDirectory)
  const allowedAdminUserIds = adminUserIds instanceof Set
    ? adminUserIds
    : new Set((Array.isArray(adminUserIds) ? adminUserIds : adminUserIds.split(',')).map((id) => id.trim()).filter(Boolean))
  const isAdmin = (userId) => allowedAdminUserIds.has(userId)
  const sessions = new Map()
  const dummyPasswordHash = bcrypt.hashSync(randomBytes(32).toString('hex'), passwordRounds)
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many authentication attempts. Please wait a few minutes and try again.' },
  })

  app.disable('x-powered-by')
  app.use(express.json({ limit: '16kb' }))

  app.use((_request, response, next) => {
    response.setHeader('X-Content-Type-Options', 'nosniff')
    response.setHeader('Referrer-Policy', 'same-origin')
    response.setHeader('X-Frame-Options', 'DENY')
    next()
  })

  function issueSession(request, response, userId) {
    const previousToken = readSessionCookie(request)
    if (previousToken) sessions.delete(previousToken)
    const token = randomBytes(32).toString('base64url')
    sessions.set(token, { userId, expiresAt: Date.now() + SESSION_LIFETIME })
    setSessionCookie(response, token)
  }

  function currentUser(request) {
    const token = readSessionCookie(request)
    const session = sessions.get(token)
    if (!session) return null
    if (session.expiresAt <= Date.now()) {
      sessions.delete(token)
      return null
    }
    const user = userStore.findById(session.userId)
    if (!user) {
      sessions.delete(token)
      return null
    }
    return { token, user }
  }

  function requireUser(request, response, next) {
    const session = currentUser(request)
    if (!session) {
      clearSessionCookie(response)
      return response.status(401).json({ error: 'Please sign in to continue.' })
    }
    request.authUser = session.user
    request.authSessionToken = session.token
    return next()
  }

  function requireAdmin(request, response, next) {
    if (!isAdmin(request.authUser.id)) {
      return response.status(403).json({ error: 'Administrator access is required.' })
    }
    return next()
  }

  app.get('/api/health', (_request, response) => response.json({ status: 'ok' }))

  app.get('/api/auth/me', (request, response) => {
    const session = currentUser(request)
    return response.json({ user: session ? publicUser(session.user, isAdmin) : null })
  })

  app.post('/api/auth/register', authLimiter, async (request, response) => {
    const body = bodyObject(request.body)
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = normalizedEmail(body.email)
    const phone = normalizedPhone(body.phone)
    const passwordError = passwordValidationError(body.password)

    if (name.length < 2 || name.length > 80) {
      return response.status(400).json({ error: 'Name must be between 2 and 80 characters.' })
    }
    if (!validEmail(email)) {
      return response.status(400).json({ error: 'Enter a valid email address.' })
    }
    if (phone === null) {
      return response.status(400).json({ error: 'Enter a valid 10-digit Indian mobile number.' })
    }
    if (passwordError) return response.status(400).json({ error: passwordError })

    const passwordHash = await bcrypt.hash(body.password, passwordRounds)
    let user
    try {
      user = userStore.create({
        name,
        email,
        phone,
        passwordHash,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    } catch (error) {
      if (error instanceof DuplicateEmailError) {
        return response.status(409).json({ error: error.message })
      }
      throw error
    }

    issueSession(request, response, user.id)
    return response.status(201).json({ user: publicUser(user, isAdmin) })
  })

  app.post('/api/auth/login', authLimiter, async (request, response) => {
    const body = bodyObject(request.body)
    const email = normalizedEmail(body.email)
    if (!email || typeof body.password !== 'string') {
      return response.status(400).json({ error: 'Enter your email and password.' })
    }
    const user = userStore.findByEmail(email)
    const passwordMatches = await bcrypt.compare(body.password, user?.passwordHash || dummyPasswordHash)
    if (!passwordMatches) {
      return response.status(401).json({ error: 'Email or password is incorrect.' })
    }

    issueSession(request, response, user.id)
    return response.json({ user: publicUser(user, isAdmin) })
  })

  app.post('/api/auth/logout', requireUser, (request, response) => {
    sessions.delete(request.authSessionToken)
    clearSessionCookie(response)
    return response.status(204).end()
  })

  app.patch('/api/auth/profile', requireUser, (request, response) => {
    const body = bodyObject(request.body)
    if (Object.hasOwn(body, 'email')) {
      return response.status(400).json({ error: 'Email changes are not available yet.' })
    }
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const phone = normalizedPhone(body.phone)
    if (name.length < 2 || name.length > 80) {
      return response.status(400).json({ error: 'Name must be between 2 and 80 characters.' })
    }
    if (phone === null) {
      return response.status(400).json({ error: 'Enter a valid 10-digit Indian mobile number.' })
    }
    const user = userStore.updateById(request.authUser.id, { name, phone })
    if (!user) return response.status(404).json({ error: 'Account not found.' })
    return response.json({ user: publicUser(user, isAdmin) })
  })

  app.post('/api/auth/password', requireUser, async (request, response) => {
    const body = bodyObject(request.body)
    if (typeof body.currentPassword !== 'string' || typeof body.newPassword !== 'string') {
      return response.status(400).json({ error: 'Enter your current and new password.' })
    }
    const passwordError = passwordValidationError(body.newPassword)
    if (passwordError) return response.status(400).json({ error: passwordError })
    const passwordMatches = await bcrypt.compare(body.currentPassword, request.authUser.passwordHash)
    if (!passwordMatches) {
      return response.status(400).json({ error: 'Your current password is incorrect.' })
    }
    const passwordHash = await bcrypt.hash(body.newPassword, passwordRounds)
    const user = userStore.updateById(request.authUser.id, { passwordHash })
    if (!user) return response.status(404).json({ error: 'Account not found.' })
    for (const [token, session] of sessions) {
      if (session.userId === user.id) sessions.delete(token)
    }
    issueSession(request, response, user.id)
    return response.json({ user: publicUser(user, isAdmin) })
  })

  registerCommerceRoutes(app, { requireUser, requireAdmin, store: commerceStore })

  app.use((error, _request, response, next) => {
    if (response.headersSent) return next(error)
    if (error instanceof SyntaxError && Object.hasOwn(error, 'body')) {
      return response.status(400).json({ error: 'Request body must be valid JSON.' })
    }
    console.error('DASHORA API request failed:', error)
    return response.status(500).json({ error: 'The request could not be completed. Please try again.' })
  })

  return app
}
