# DASHORA

**Freshness Meets Speed.** DASHORA is a responsive quick-commerce storefront MVP for exploring local groceries and placing a simulated 10-minute delivery order.

## Application overview

This frontend-only demonstration features a searchable grocery catalog, category filters, a persistent shopping cart, and a validated demo checkout. It does not collect payment or dispatch real deliveries.

## Technology

- React 19 and JavaScript
- Vite
- React Router
- Custom CSS
- Framer Motion
- Lucide React
- Browser localStorage and sessionStorage for demo state

## Project structure

```text
src/
  components/    Shared header, footer, product card, and cart drawer
  context/       Persistent cart state
  data/          Mock categories and grocery catalog
  pages/         Home, checkout, and order confirmation
  App.jsx        Application routes and shared layout
  App.css        Component and responsive styles
  index.css      Global styles and brand tokens
```

## Get started

Install Node.js LTS, then run these commands from the project directory:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build:

```bash
npm run build
```

## MVP features

- Product catalog with 24 grocery and everyday products
- Category filtering and instant search by product name, category, or detail
- Cart drawer with quantity controls, removal, subtotal, delivery charge, and total
- Cart persistence across page reloads using localStorage
- Customer and address form with Indian mobile-number validation
- Demo order ID, order summary, and estimated 10-minute delivery confirmation
- Responsive layout for desktop, tablet, and mobile

Product photography is loaded from Unsplash. A local initials fallback is shown if an individual product image cannot load; an internet connection is needed for remote photos and Google Fonts.

## Current limitations

- No backend, account system, inventory, order tracking, payments, or actual fulfillment
- Products and the sample delivery areas are static mock data
- Demo order details are held in the current browser session only

## Future roadmap

Keep future features isolated in feature branches: user authentication, backend APIs and database, admin and inventory tools, live order tracking, payment integration, recommendations, and delivery management.

Suggested branch names: `feature/user-authentication`, `feature/backend-api`, `feature/admin-dashboard`, `feature/order-tracking`, `feature/payment-integration`, `feature/recommendation-system`, and `feature/delivery-management`.
