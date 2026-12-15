import { RenderMode, ServerRoute } from '@angular/ssr';
import { CATEGORIES, PRODUCTS } from './core/data/catalog.data';

/**
 * GitHub Pages build: no server, so catalog pages are prerendered to static HTML at build time.
 * Link previews (WhatsApp, Facebook, X) read that HTML without running JavaScript.
 * Everything else boots in the browser from the 404.html fallback.
 */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'shop', renderMode: RenderMode.Prerender },
  { path: 'category/:slug', renderMode: RenderMode.Prerender, getPrerenderParams: async () => CATEGORIES.map((c) => ({ slug: c.slug })) },
  { path: 'product/:slug', renderMode: RenderMode.Prerender, getPrerenderParams: async () => PRODUCTS.map((p) => ({ slug: p.slug })) },
  { path: '**', renderMode: RenderMode.Client },
];
