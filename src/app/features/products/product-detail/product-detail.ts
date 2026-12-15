import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, linkedSignal, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CATEGORIES, GENDER_LABELS, TYPE_LABELS } from '../../../core/data/catalog.data';
import { ProductColor } from '../../../core/models/product.model';
import { CartService, FREE_SHIPPING_FROM, maxQtyFor } from '../../../core/services/cart.service';
import { ProductService } from '../../../core/services/product.service';
import { SITE_URL, SeoService } from '../../../core/services/seo.service';
import { WishlistService } from '../../../core/services/wishlist.service';
import { LOW_STOCK, findVariant, totalStock } from '../../../core/utils/catalog-query';
import { Breadcrumb, Crumb } from '../../../shared/components/breadcrumb';
import { EmptyState } from '../../../shared/components/empty-state';
import { Icon } from '../../../shared/components/icon';
import { Swipe } from '../../../shared/directives/drag';
import { ProductRail } from '../../../shared/components/product-rail';
import { EgpPipe } from '../../../shared/pipes/egp.pipe';

@Component({
  selector: 'app-product-detail',
  imports: [Breadcrumb, EmptyState, Icon, ProductRail, Swipe, EgpPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.scss',
})
export class ProductDetail {
  private cart = inject(CartService);
  private seo = inject(SeoService);
  private site = inject(SITE_URL);
  protected wishlist = inject(WishlistService);

  readonly slug = input.required<string>();

  // Derived synchronously from the catalog so the server HTML and the first browser render match (hydration).
  private readonly all = toSignal(inject(ProductService).getAll());
  protected readonly loading = computed(() => this.all() === undefined);
  protected readonly product = computed(() => this.all()?.find((p) => p.slug === this.slug()) ?? null);

  // Selections reset whenever another product loads.
  protected readonly imageIndex = linkedSignal(() => (this.product(), 0));
  protected readonly color = linkedSignal<ProductColor | undefined>(() => this.product()?.colors[0]);
  protected readonly size = linkedSignal<number | null>(() => (this.product(), this.color(), null));
  protected readonly qty = linkedSignal(() => (this.product(), this.size(), 1));
  protected readonly sizeError = signal(false);

  protected readonly freeShippingFrom = FREE_SHIPPING_FROM;
  private sizeGuide = viewChild<ElementRef<HTMLDialogElement>>('sizeGuide');

  /** EU size → UK size and foot length in cm. */
  protected readonly sizeChart = [
    [36, 3.5, 23], [37, 4, 23.5], [38, 5, 24], [39, 6, 25], [40, 6.5, 25.5], [41, 7.5, 26.5],
    [42, 8, 27], [43, 9, 27.5], [44, 9.5, 28.5], [45, 10.5, 29], [46, 11, 30],
  ] as const;

  /** "Arrives between" window: 2 to 5 days from today, western digits to match prices. */
  protected readonly delivery = (() => {
    const fmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
    const at = (days: number) => fmt.format(new Date(Date.now() + days * 864e5));
    return { from: at(2), to: at(5) };
  })();
  protected readonly lowStock = LOW_STOCK;

  /** Stock per size for the selected colour. */
  protected readonly sizeStock = computed(() => {
    const p = this.product();
    const color = this.color();
    if (!p || !color) return new Map<number, number>();
    return new Map(p.sizes.map((s) => [s, findVariant(p, color.name, s)?.stock ?? 0]));
  });
  protected readonly variant = computed(() => {
    const p = this.product();
    const size = this.size();
    return p && this.color() && size !== null ? findVariant(p, this.color()!.name, size) : undefined;
  });
  /** How many more of the selected variant can still go in the cart. */
  protected readonly maxQty = computed(() => {
    const v = this.variant();
    return v ? Math.max(0, maxQtyFor(v.stock) - this.cart.qtyOf(v.sku)) : 10;
  });
  protected readonly someSizesOut = computed(() => [...this.sizeStock().values()].some((n) => n === 0));
  protected readonly colorSoldOut = computed(() => [...this.sizeStock().values()].every((n) => n === 0));
  protected readonly soldOut = computed(() => !!this.product() && totalStock(this.product()!) === 0);

  protected readonly saved = computed(() => !!this.product() && this.wishlist.has(this.product()!.id));
  protected readonly discount = computed(() => {
    const p = this.product();
    return p?.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  });
  protected readonly typeLabel = computed(() => (this.product() ? TYPE_LABELS[this.product()!.type] : ''));
  protected readonly genderLabel = computed(() => (this.product() ? GENDER_LABELS[this.product()!.gender] : ''));

  protected readonly crumbs = computed<Crumb[]>(() => {
    const p = this.product();
    if (!p) return [];
    const cat = CATEGORIES.find((c) => c.kind === 'type' && c.value === p.type)!;
    return [{ label: cat.title, link: `/category/${cat.slug}` }, { label: p.name }];
  });

  protected readonly related = computed(() => {
    const p = this.product();
    const all = this.all();
    if (!p || !all) return [];
    const sameType = all.filter((x) => x.id !== p.id && x.type === p.type);
    const others = all.filter((x) => x.id !== p.id && x.type !== p.type && x.gender === p.gender);
    return [...sameType, ...others].slice(0, 4);
  });

  constructor() {
    effect(() => {
      if (this.loading()) return;
      const p = this.product();
      const path = `/product/${this.slug()}`;
      if (!p) return this.seo.notFound(path);
      this.seo.set({
        title: `${p.name} | عروبة`,
        description: p.description,
        path,
        image: p.images[0],
        type: 'product',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: p.name,
          sku: p.sku,
          description: p.description,
          image: p.images,
          brand: { '@type': 'Brand', name: 'عروبة' },
          material: p.material,
          offers: {
            '@type': 'Offer',
            url: this.site + path,
            priceCurrency: 'EGP',
            price: p.price,
            availability: totalStock(p) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
          },
        },
      });
    });
  }

  protected step(dir: 1 | -1): void {
    const count = this.product()?.images.length ?? 1;
    this.imageIndex.update((i) => (i + dir + count) % count);
  }

  /** Hover zoom follows the pointer by moving the transform origin. */
  protected zoom(e: PointerEvent): void {
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
  }

  protected openSizeGuide(): void {
    this.sizeGuide()?.nativeElement.showModal();
  }

  protected closeSizeGuide(): void {
    this.sizeGuide()?.nativeElement.close();
  }

  protected pickSize(size: number): void {
    this.size.set(size);
    this.sizeError.set(false);
  }

  protected changeQty(delta: number): void {
    this.qty.update((q) => Math.min(this.maxQty(), Math.max(1, q + delta)));
  }

  protected addToCart(): void {
    const p = this.product();
    const size = this.size();
    if (!p) return;
    if (size === null) {
      this.sizeError.set(true);
      return;
    }
    this.cart.add(p, size, this.color() ?? p.colors[0], this.qty());
    this.qty.set(1);
  }
}
