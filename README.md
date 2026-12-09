# DASHORA

**Freshness Meets Speed.** DASHORA is a responsive quick-commerce application for exploring local groceries and placing a simulated 10-minute delivery order.

## Application overview

The `userauth` branch extends the V1 storefront with local registration, sign-in, a protected customer profile, profile editing, password changes, and sign-out. It includes a small Node.js API so account credentials are never kept in browser storage.

## Technology

- React 19, JavaScript, and Vite
- Express API with React Router
- bcrypt password hashing and server-managed HTTP-only sessions
- Framer Motion, Lucide React, and custom responsive CSS
- Local JSON user store for this standalone demo

## Project structure

```text
server/
  app.js            Auth API, session handling, and validation
  index.js          Local API server entry point
  userStore.js      Atomic local user-file persistence
src/
  api/              Frontend API requests
  components/       Shared header, footer, cards, and auth layout
  context/          Cart and authentication state
  data/             Mock product catalog
  hooks/            Cart and auth hooks
  pages/            Storefront, checkout, auth, and profile pages
tests/
  auth.test.js      API integration tests
```

## Run locally

Install Node.js LTS, then run these commands from the Dashora project directory:

```bash
npm install
npm run dev
```

The dev command starts the Vite website at `http://127.0.0.1:5173` and the auth API at `http://127.0.0.1:3001`. Vite proxies `/api` requests to the local API.

Useful checks:

```bash
npm test
npm run lint
npm run build
```

## Features

- 24 grocery and everyday products with search, category filters, and responsive product cards
- Persistent cart with quantity controls, delivery fee, subtotal, and total
- Validated demo checkout and order confirmation; no actual payment or delivery
- Sign up with name, email, optional Indian mobile number, and password
- Sign in, sign out, protected customer profile, and editable name/mobile number
- Change password after verifying the current password
- Bcrypt-hashed passwords, random HTTP-only SameSite session cookies, and rate-limited sign-in/sign-up endpoints
- Auth API tests for registration, profile access/editing, login failures, password changes, and logout

Local accounts are written to `.dashora-data/users.json`, which is ignored by Git. Passwords are stored as bcrypt hashes, not plaintext. Sessions are held in server memory and are cleared when the API restarts.

## Current limitations

- This is a local development/demo auth system, not a production identity service.
- Email verification and password recovery are not implemented.
- Account data uses a local JSON file; use a managed database and a durable server-side session store before deployment.
- Production deployment also requires HTTPS, secure secrets/operations, backups, and monitoring.
- Product and delivery-area data are static; checkout does not collect payment or schedule fulfillment.

## Branch roadmap

The V1 storefront is on `main`; this authentication work is on `userauth`. Future work can branch from the appropriate baseline for backend/catalog APIs, admin and inventory tools, live order tracking, payment integration, recommendations, and delivery management.
