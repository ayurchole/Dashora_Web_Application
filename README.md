# DASHORA

**Freshness Meets Speed.** DASHORA is a responsive quick-commerce application for exploring local groceries, placing a simulated 10-minute delivery order, and managing a product catalogue and inventory.

## Application overview

The `backend` branch extends the storefront and user authentication with local product/inventory APIs, persistent demo orders, and an administrator dashboard for catalogue and order management.

## Technology

- React 19, JavaScript, and Vite
- Express API with React Router
- bcrypt password hashing and server-managed HTTP-only sessions
- Framer Motion, Lucide React, and custom responsive CSS
- Local JSON user store for this standalone demo

## Project structure

```text
server/
  app.js            Auth API, sessions, and commerce route registration
  commerceRoutes.js Product, inventory, order, and admin API routes
  commerceStore.js  Local JSON product/order persistence
  index.js          Local API server entry point
  userStore.js      Atomic local user-file persistence
src/
  api/              Frontend auth and commerce API requests
  components/       Shared header, footer, cards, and auth layout
  context/          Cart and authentication state
  data/             Mock product catalog
  hooks/            Cart and auth hooks
  pages/            Storefront, checkout, auth, profile, and admin dashboard
tests/
  auth.test.js      Authentication API integration tests
  commerce.test.js  Product, inventory, and order API integration tests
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
- Product catalogue API with search/category filters and admin-only create, update, inventory, and delete operations
- Server-priced checkout orders with inventory validation, stock reservation, admin status updates, and inventory restoration when cancelled
- Admin dashboard for catalogue/inventory maintenance and order management
- Auth and commerce API integration tests

## Commerce API

| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/api/products?search=&category=` | Public |
| `GET` | `/api/products/:id` | Public |
| `POST` | `/api/orders` | Public demo checkout |
| `POST`, `PATCH`, `DELETE` | `/api/admin/products` and `/api/admin/products/:id` | Admin |
| `PATCH` | `/api/admin/products/:id/inventory` | Admin |
| `GET` | `/api/admin/orders` | Admin |
| `PATCH` | `/api/admin/orders/:id` | Admin |

Order requests provide customer details and product IDs/quantities; prices, totals, and stock changes are calculated by the API from the current catalogue.

## Admin access (local demo)

Register the account that should manage the dashboard, then retrieve its user ID from the authenticated `/api/auth/me` response. Configure the API with that ID and restart the dev server:

```powershell
$env:DASHORA_ADMIN_USER_IDS = "your-user-id"
npm run dev
```

Comma-separated user IDs can be provided to grant access to more than one administrator. The allowlist uses account IDs rather than email addresses because this demo does not verify email ownership. Admin-only API routes enforce the allowlist on the server. Product and order data are stored in the ignored `.dashora-data/` directory alongside the local user store.

Local accounts are written to `.dashora-data/users.json`, which is ignored by Git. Passwords are stored as bcrypt hashes, not plaintext. Sessions are held in server memory and are cleared when the API restarts.

## Current limitations

- This is a local development/demo auth system, not a production identity service.
- Email verification and password recovery are not implemented.
- Account data uses a local JSON file; use a managed database and a durable server-side session store before deployment.
- Production deployment also requires HTTPS, secure secrets/operations, backups, and monitoring.
- Checkout does not collect payment or schedule fulfillment; orders are stored only for local demo administration.

## Branch roadmap

The `backend` branch contains the commerce API and admin tools. Future work can add managed database storage, live order tracking, payment integration, recommendations, and delivery management.
