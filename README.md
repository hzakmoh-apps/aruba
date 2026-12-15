# عروبة (Aruba) — متجر أحذية

An Arabic-first (RTL) footwear storefront built with Angular 22, signals and lazy-loaded standalone routes.

## Run

```bash
npm install
npm start            # http://localhost:4200
npm run build        # production build in dist/aruba
node src/app/core/utils/catalog-query.spec.ts   # filter/search self-check
```

## Structure

```
src/app/
  core/       models, mock catalog data, services (product, cart, wishlist, toast), filter/search utils
  shared/     hero slider, product card + rail, icons, empty state, breadcrumb, size ruler, skeleton, EGP pipe
  layouts/    main layout: announcement bar, overlay header + mega menu, mobile drawer, footer, toasts
  features/   home, products (shop + category, product detail), cart, checkout, wishlist, search, auth, not-found
```

- `/shop` and `/category/:slug` share one component; a category pins one filter and adds a photo intro.
- Cart and wishlist are signals persisted to `localStorage` (`aruba.cart.v2`, `aruba.wishlist`). Cart lines are keyed by variant SKU.
- Every product has a base SKU (`ARB-FRM-001`) and one variant SKU per colour × size (`ARB-FRM-001-BRN-42`) with its own `stock`; the cart never exceeds stock.
- SSR: product, category, shop and home pages render on the server with title, canonical, Open Graph and Product JSON-LD; unknown pages return a real 404. Cart, checkout, wishlist and auth render client-only (`app.routes.server.ts`). Run the build with `npm run serve:ssr:aruba`.
- Hero slides live in `HERO_SLIDES` (`core/data/catalog.data.ts`). The size-grading artwork (`public/images/graded-nest.webp`) and its design notes are in `design/`.
- Prices are EGP integers, formatted by the `egp` pipe (`3,250 ج.م`).

## GitHub Pages demo

`.github/workflows/pages.yml` publishes a static build (`--configuration production,pages`): home, shop, categories and products are
prerendered to HTML with share-preview tags (`app.routes.server.pages.ts`, origin in `environments/site.pages.ts`); other pages load from `404.html`. It goes to
`https://<user>.github.io/<repo>/` on every push to `main`. In the repo, set **Settings → Pages → Source** to **GitHub Actions** once.
Local check: `npx ng build --configuration production,pages --base-href /aruba/`.

## Connecting a real backend

`ProductService` returns Observables from mock data in `core/data/catalog.data.ts`. Replace its method bodies with
`HttpClient` calls (add `provideHttpClient()` in `app.config.ts`); components stay unchanged. Lines marked
`shortcut:` are the remaining mock points: newsletter, checkout order, login/register/forgot-password.

## Before going live

- Serve security headers from the host (Content-Security-Policy, HSTS, X-Content-Type-Options, Referrer-Policy).
- Set `SITE_URL` (`core/services/seo.service.ts`) and `security.allowedHosts` (`angular.json`) to the real domain.
- Replace the deterministic mock stock in `mockVariants()` with real inventory.
- Product photos are hot-linked from Unsplash for the demo; move real product photography to your own CDN.
