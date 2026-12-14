import { DOCUMENT, Injectable, InjectionToken, RESPONSE_INIT, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

/** Public origin used for canonical and og:url. Override per environment via providers. */
export const SITE_URL = new InjectionToken<string>('SITE_URL', { factory: () => 'https://aruba.example' });

const DEFAULT_DESCRIPTION =
  'Aruba متجر أحذية مصري: سنيكرز، أحذية رسمية، بوت وصنادل من الجلد الطبيعي مع توصيل لكل المحافظات والدفع عند الاستلام.';
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=1200&h=630&fit=crop&q=80';

export interface PageSeo {
  title: string;
  description?: string;
  /** Path without origin, e.g. /product/derby-leather */
  path: string;
  image?: string;
  type?: 'website' | 'product';
  noindex?: boolean;
  jsonLd?: object;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private title = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);
  private site = inject(SITE_URL);
  private response = inject(RESPONSE_INIT, { optional: true });

  set(page: PageSeo): void {
    const url = this.site + page.path.split('?')[0];
    const description = page.description ?? DEFAULT_DESCRIPTION;
    this.title.setTitle(page.title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'robots', content: page.noindex ? 'noindex, follow' : 'index, follow' });
    this.meta.updateTag({ property: 'og:title', content: page.title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: page.type ?? 'website' });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: page.image ?? DEFAULT_IMAGE });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.setCanonical(page.noindex ? null : url);
    this.setJsonLd(page.jsonLd ?? null);
  }

  /** Real 404 status for crawlers when rendered on the server; no-op in the browser. */
  notFound(path: string): void {
    if (this.response) this.response.status = 404;
    this.set({ title: 'الصفحة غير موجودة | Aruba', path, noindex: true });
  }

  private setCanonical(url: string | null): void {
    let link = this.doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!url) return link?.remove();
    if (!link) {
      link = this.doc.createElement('link');
      link.rel = 'canonical';
      this.doc.head.appendChild(link);
    }
    link.href = url;
  }

  private setJsonLd(data: object | null): void {
    let script = this.doc.head.querySelector<HTMLScriptElement>('script#ld-json');
    if (!data) return script?.remove();
    if (!script) {
      script = this.doc.createElement('script');
      script.id = 'ld-json';
      script.type = 'application/ld+json';
      this.doc.head.appendChild(script);
    }
    // Escape "<" so product text can never close the script tag.
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
  }
}
