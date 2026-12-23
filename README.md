# Souqly Dashboard

Admin dashboard for the Souqly e-commerce API.

**Backend repo:** [mohamed-elshami/souqly-api](https://github.com/mohamed-elshami/souqly-api)

## Features

- Admin-only sign in and an overview of revenue, orders, stock and best sellers
- Searchable, sortable tables for products, categories, subcategories, brands, coupons, orders, reviews and users
- Detail pages, including each user's orders, reviews, wishlist and addresses
- Adding several products one after another
- Your own profile, password, addresses, wishlist and cart

## Built with

React 19, React Router, TypeScript, TanStack Query and Table, Tailwind CSS and shadcn/ui.

## Getting started

You need Node.js 24, a running [Souqly API](https://github.com/mohamed-elshami/souqly-api), and an account on it with the `admin` role.

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

The dashboard runs on `http://localhost:5173`.

## Environment variables

| Variable | Purpose |
|---|---|
| `API_URL` | Address of the Souqly API, without `/api/v1` |
| `SESSION_SECRET` | Signs the sign-in cookie. Use a long random value |

Create a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Never commit `.env`. When you deploy, set both variables on the host.

## How sign-in works

The browser only talks to this app. The app's server forwards requests to the API and keeps the login token in a signed, `httpOnly` cookie that page scripts cannot read. In production, serve the dashboard over HTTPS.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Serve the production build |
| `npm run typecheck` | Check types |

## Note

Viewing another user's cart needs a `GET /users/:id/cart` endpoint, which the API does not have yet.

Scaffolded with [React Dose CLI](https://github.com/mohamed-elshami/React-Dose).
