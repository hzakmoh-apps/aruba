import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Catalog pages are server-rendered per request so crawlers get full HTML with live price and stock
 * (prerendering would freeze stock at build time; put a short CDN cache in front instead).
 * Per-user pages have nothing to index and read localStorage, so they render in the browser only.
 */
export const serverRoutes: ServerRoute[] = [
  { path: 'cart', renderMode: RenderMode.Client },
  { path: 'checkout', renderMode: RenderMode.Client },
  { path: 'wishlist', renderMode: RenderMode.Client },
  { path: 'login', renderMode: RenderMode.Client },
  { path: 'register', renderMode: RenderMode.Client },
  { path: 'forgot-password', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
];
