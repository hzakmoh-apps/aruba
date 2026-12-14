import { ApplicationRef, DOCUMENT, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { Observable, delay, of } from 'rxjs';
import { CATEGORIES, PRODUCTS } from '../data/catalog.data';
import { Category, Product } from '../models/product.model';

const LATENCY_MS = 350;

/**
 * Catalog access. Every method returns an Observable so swapping the mock for
 * HttpClient (e.g. `http.get<Product[]>('/api/products')`) changes nothing in components;
 * with HttpClient, `provideClientHydration()`'s transfer cache takes over the job `latency` does here.
 */
@Injectable({ providedIn: 'root' })
export class ProductService {
  // Simulated network latency only for browser navigations. The server must render real data,
  // and the first browser render must match that HTML to hydrate, so both get data synchronously.
  private isServer = isPlatformServer(inject(PLATFORM_ID));
  private latency = this.isServer || inject(DOCUMENT).querySelector('[ng-server-context]') ? 0 : LATENCY_MS;

  constructor() {
    if (!this.isServer && this.latency === 0) {
      inject(ApplicationRef).whenStable().then(() => (this.latency = LATENCY_MS));
    }
  }

  getAll(): Observable<Product[]> {
    return this.respond(PRODUCTS);
  }

  getBySlug(slug: string): Observable<Product | null> {
    return this.respond(PRODUCTS.find((p) => p.slug === slug) ?? null);
  }

  getCategories(): Category[] {
    return CATEGORIES;
  }

  getCategory(slug: string): Category | undefined {
    return CATEGORIES.find((c) => c.slug === slug);
  }

  private respond<T>(value: T): Observable<T> {
    return this.latency ? of(value).pipe(delay(this.latency)) : of(value);
  }
}
