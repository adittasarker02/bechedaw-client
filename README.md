# Bechedaw.com (Client)

**Community Buy & Sell Marketplace for Pre-Owned Goods.** Next.js front end for Bechedaw.com: browse moderated listings, pay securely, and manage everything from role-based dashboards for buyers, sellers and admins.

- **Live URL:** `https://bechedaw-client-livid.vercel.app/` 
- **Server repository:** see `https://github.com/adittasarker02/bechedaw-server` 
- **Live API:** `https://bechedaw-server-4dl6.vercel.app/`

## Purpose

Social-media buy-and-sell groups have no seller verification, no search and no safe payment. Bechedaw.com replaces them with admin-approved sellers, moderated listings, advanced search, online payment through SSLCommerz, buyer reviews, an admin console, and an AI shopping assistant.

## Test credentials

Password for every account: `Demo@1234`

| Role | Email |
| --- | --- |
| Admin | admin@bechedaw.com |
| Seller (approved) | seller@bechedaw.com |
| Buyer (user) | buyer@bechedaw.com |
| Seller (pending approval) | pending@bechedaw.com |

## Key features

- Unique price-tag visual identity (indigo + marigold), fully responsive, skeleton loaders, empty and error states, toasts, confirmation dialogs.
- **Auth with BetterAuth + MongoDB adapter**: email/password, optional Google login, role chosen at sign-up (Buy or Sell), JWT plugin for API calls, sessions survive page refresh, banned users cannot log in.
- **RBAC**: Admin, User and Seller dashboards with separate sidebars. Pending sellers see a status page. Unauthorized and 404 pages.
- **Marketplace**: featured listings, categories, listing details with gallery, wishlist (with price-drop notifications), related items.
- **Challenge 2 - search**: title/description search, category, price range, condition, location, four sorts and pagination, all done by the API with MongoDB operators. Filters live in the URL.
- **Checkout and payment**: shipping form, SSLCommerz redirect. Price is never sent from the browser.
- **Orders**: timeline, ship, mark delivered, cancel, refund request, PDF receipt download, one review per delivered order.
- **Challenge 1 - Bechedaw Assistant**: chat widget that recommends real listings only (cards come from the database).
- **Challenge 4 - analytics**: charts for all three dashboards driven by backend aggregation pipelines (Recharts).
- Notification bell for approvals, orders, payments, reviews and price drops.
- Admin: users (ban, promote, details), sellers (approve, reject, suspend), listings (approve, reject, feature, remove), categories CRUD, orders and refunds, transactions, reviews.

## Run locally

```bash
cp .env.example .env.local   # fill in the values
npm install
npm run dev                  # http://localhost:3000
```

Start the server first (see the server README) and run `npm run seed` there to create demo data.

### Environment variables

| Name | Purpose |
| --- | --- |
| `BETTER_AUTH_URL` | Public URL of this site, no trailing slash |
| `BETTER_AUTH_SECRET` | Random secret (`openssl rand -base64 32`) |
| `MONGODB_URI`, `MONGODB_DB` | Same database as the server |
| `NEXT_PUBLIC_API_URL` | Server base URL ending in `/api/v1` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_GOOGLE_ENABLED` | Optional Google login |

No secret is committed. `.env*` files are git-ignored.

## Deploy to Vercel

1. Import this repository in Vercel (framework: Next.js).
2. Add the environment variables above. Set `BETTER_AUTH_URL` to the final Vercel URL and `NEXT_PUBLIC_API_URL` to the deployed server URL plus `/api/v1`.
3. Deploy. Every route can be refreshed safely because sessions are read from the BetterAuth cookie and dashboards wait for the session before deciding anything.

## npm packages used

`next`, `react`, `react-dom`, `better-auth`, `mongodb`, `motion` (Framer Motion), `recharts`, `sonner`, `lucide-react`, `jspdf`, `tailwindcss`, `@tailwindcss/postcss`, `@fontsource-variable/bricolage-grotesque`, `@fontsource-variable/schibsted-grotesk`, `eslint`, `eslint-config-next`.

## Notes

- Product pictures are real photos in `public/products/<slug>.jpg`; the seed points to them. Page backgrounds are in `public/bg/`. Sellers upload their own photos from the dashboard.
