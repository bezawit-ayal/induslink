# Bahir Dar Special Economic Zone — Digital B2B Showcase & Tenant Portal

A full-stack B2B prototype connecting manufacturers in Bahir Dar Special Economic Zone with international buyers, domestic suppliers and investors.

The platform complements the national IPDC website. It provides a verified tenant directory, product catalogs, Request-for-Quote (RFQ) routing, investment and shed information, English/Amharic interfaces, and an optional standalone factory website example.

> **Demonstration notice:** Manufacturer profiles, products, sheds, contacts and investment details are fictional sample records unless marked verified by park administration in this prototype. They are not official park information. Confirm official details with authorized park management before relying on them. Manufacturers cannot self-assign verification status.

## Stack

- **Frontend:** React, Vite, React Router, Lucide React, CSS
- **Backend:** Node.js, Express, JWT, bcrypt
- **Database:** MongoDB via Mongoose (optional; in-memory demo mode if unavailable)

## Requirements

- Node.js 20+ and npm
- MongoDB optional — the API starts with in-memory demonstration data when `MONGODB_URI` is unset or unavailable

## Install and run

From the project root:

```powershell
npm install
npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- API: [http://localhost:5000](http://localhost:5000)

Vite proxies `/api` requests to the Express API.

Run workspaces separately:

```powershell
npm run dev --workspace backend
npm run dev --workspace frontend
```

Build and start:

```powershell
npm run build
npm start
```

The production build writes the React app to `frontend/dist`. Express serves
that build and falls back to `index.html` for browser routes, so direct loads
and refreshes of React Router pages work on the same origin as the API.
Frontend API requests use relative `/api` URLs. The service health check is
available at `/api/health`.

## Render deployment

The root [render.yaml](./render.yaml) configures a single Render Web Service:

- **Root Directory:** leave blank (repository root)
- **Runtime:** Node
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment:** `NODE_ENV=production`, generated `JWT_SECRET`,
  `MONGODB_URI` (set to your MongoDB connection string), and
  `CLIENT_ORIGIN=https://induslink.onrender.com`

In Render, create the service from the repository using the Blueprint file.
Set the `MONGODB_URI` value in the service environment if MongoDB persistence
is required. Render supplies `PORT`; do not set it manually. The service builds
the frontend and starts Express, which serves both the site and API at
`https://induslink.onrender.com`.

## Environment configuration

Copy `.env.example` or `backend/.env.example` to `backend/.env`:

```
PORT=5000
JWT_SECRET=replace-this-with-a-long-random-secret
MONGODB_URI=
CLIENT_ORIGIN=http://localhost:5173
```

Set `JWT_SECRET` to a long unique secret before any deployment. Set `MONGODB_URI` to enable MongoDB persistence.

## Demonstration accounts

| Role | Email | Password |
|------|-------|----------|
| Park administrator | `admin@demo.example` | `Admin123!` |
| Manufacturer (Lake Tana Textile Studio) | `manufacturer@demo.example` | `Factory123!` |

- Manufacturers manage their own profile, products and RFQ inbox.
- Park administrators manage verification, sheds and investment information.
- Verification can only be changed by administrators.

## Project structure

```
frontend/
  src/
    assets/
    components/
    pages/
    layouts/
    context/
    services/
    translations/
    styles/
    app.jsx
    main.jsx
backend/
  config/
  controllers/
  models/
  routes/
  middleware/
  services/
  uploads/
  server.js
  .env.example
```

## Key routes

**Public portal**

- `/` Home
- `/about` About the SEZ
- `/manufacturers` Manufacturer directory
- `/manufacturers/:id` Manufacturer profile
- `/products` Product catalog
- `/products/:id` Product details
- `/rfq` Request a Quote
- `/investment` Investment opportunities
- `/sheds` Available sheds
- `/contact` Contact

**Management**

- `/login` Sign in
- `/dashboard` Manufacturer or admin workspace

**Tier 2 example**

- `/factory/lake-tana-textile-studio` Standalone corporate factory website sample

## Hackathon demonstration flow

1. Open the homepage as an international buyer.
2. Browse manufacturing sectors and open **Textiles & Apparel**.
3. Open **Lake Tana Textile Studio**.
4. Review products (e.g. Cotton Workwear) and MOQ.
5. Submit an RFQ — stored via `POST /api/rfqs`.
6. Sign in as `manufacturer@demo.example` and open the RFQ inbox.
7. Sign in as `admin@demo.example` and verify a tenant.
8. Explore investment and shed pages.
9. Switch language to Amharic.
10. Open the standalone factory website example.

## Business model

- **Tier 1:** Free centralized park portal (pilot)
- **Tier 2:** Optional paid standalone factory websites (separate from the free portal)

## Out of scope

This prototype does not include AI features, shopping carts, payments, logistics tracking, inventory management, blockchain, or other features outside the original B2B showcase concept.
