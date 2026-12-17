# STEAM — The Streetwear Edit

STEAM's selected direction is now a single responsive React and TypeScript storefront. The interface uses mock catalogue data and client-side interactions; no server, authentication, payment processing or order API is connected.

## Frontend features

- Homepage with category discovery, new arrivals, bestsellers, campaign feature and brand story.
- Product catalogue with search, category filters, popularity/newest/price sorting and Naira pricing.
- Product details with size and colour selection, quantity controls and wishlist action.
- Cart and wishlist persisted in local storage, plus a demonstration checkout.
- About and contact pages with client-side form validation and success feedback.
- Supplied STEAM logo and responsive layouts for mobile through desktop.

Mock catalogue data and local persistence live in `src/services/`; shared domain types live in `src/types/`. Replace those service boundaries with API calls in the next phase.

## Run locally

Requires Node.js 18 or newer.

```sh
npm install
npm run dev
```

Product photographs and Google Fonts are loaded externally and need an internet connection. Prices, product copy and checkout behavior are demonstration content.

## Checks

```sh
npm run typecheck
npm run build
```
