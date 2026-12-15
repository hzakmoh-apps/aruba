import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CATEGORIES, GENDER_LABELS, TYPE_LABELS } from '../../../core/data/catalog.data';
import { Gender, ProductColor, ProductType } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { SeoService } from '../../../core/services/seo.service';
import { SortKey, filterProducts, sortProducts } from '../../../core/utils/catalog-query';
import { Breadcrumb } from '../../../shared/components/breadcrumb';
import { EmptyState } from '../../../shared/components/empty-state';
import { Icon } from '../../../shared/components/icon';
import { ProductCard } from '../../../shared/components/product-card';
import { ProductGridSkeleton } from '../../../shared/components/product-grid-skeleton';
import { EgpPipe } from '../../../shared/pipes/egp.pipe';

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'المقترح' },
  { value: 'newest', label: 'الأحدث' },
  { value: 'best-selling', label: 'الأكثر مبيعاً' },
  { value: 'price-asc', label: 'السعر: من الأقل للأعلى' },
  { value: 'price-desc', label: 'السعر: من الأعلى للأقل' },
];
const SORT_KEYS = SORTS.map((s) => s.value);

/** One page for /shop and /category/:slug — a category just pins one filter and adds an intro. */
@Component({
  selector: 'app-shop',
  imports: [RouterLink, Breadcrumb, EmptyState, Icon, ProductCard, ProductGridSkeleton, EgpPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shop.html',
  styleUrl: './shop.scss',
})
export class Shop {
  private api = inject(ProductService);
  private seo = inject(SeoService);
  private all = toSignal(this.api.getAll());

  /** Route param and query params, bound by withComponentInputBinding. */
  readonly slug = input<string>();
  readonly size = input<string>();
  readonly sort = input<string>();

  protected readonly sorts = SORTS;
  protected readonly typeOptions = Object.entries(TYPE_LABELS) as [ProductType, string][];
  protected readonly genderOptions = (Object.entries(GENDER_LABELS) as [Gender, string][]).filter(([g]) => g !== 'unisex');
  protected readonly categories = CATEGORIES;

  protected readonly category = computed(() => (this.slug() ? this.api.getCategory(this.slug()!) : undefined));
  protected readonly unknownCategory = computed(() => !!this.slug() && !this.category());

  // Each filter resets when the route (category or query) changes.
  protected readonly types = linkedSignal<ProductType[]>(() => (this.slug(), []));
  protected readonly genders = linkedSignal<Gender[]>(() => (this.slug(), []));
  protected readonly colors = linkedSignal<string[]>(() => (this.slug(), []));
  protected readonly sizes = linkedSignal<number[]>(() => (this.size() ? [Number(this.size())] : []));
  protected readonly maxPrice = linkedSignal<number | null>(() => (this.slug(), null));
  protected readonly sortBy = linkedSignal<SortKey>(() =>
    SORT_KEYS.includes(this.sort() as SortKey) ? (this.sort() as SortKey) : 'featured',
  );
  protected readonly filtersOpen = signal(false);

  /** Products in scope before user filters: the whole catalog or one category. */
  private readonly scope = computed(() => {
    const all = this.all();
    const cat = this.category();
    if (!all || !cat) return all;
    return all.filter((p) =>
      cat.kind === 'type' ? p.type === cat.value : p.gender === cat.value || p.gender === 'unisex',
    );
  });

  protected readonly availableSizes = computed(() => [...new Set(this.scope()?.flatMap((p) => p.sizes))].sort((a, b) => a - b));
  protected readonly availableColors = computed(() => {
    const map = new Map<string, ProductColor>();
    this.scope()?.forEach((p) => p.colors.forEach((c) => map.set(c.name, c)));
    return [...map.values()];
  });
  protected readonly priceCeiling = computed(() => {
    const prices = this.scope()?.map((p) => p.price) ?? [];
    return prices.length ? Math.ceil(Math.max(...prices) / 100) * 100 : 0;
  });

  protected readonly results = computed(() => {
    const scope = this.scope();
    if (!scope) return undefined;
    const filtered = filterProducts(scope, {
      types: this.types(),
      genders: this.genders(),
      sizes: this.sizes(),
      colors: this.colors(),
      maxPrice: this.maxPrice(),
    });
    return sortProducts(filtered, this.sortBy());
  });

  protected readonly activeCount = computed(
    () => this.types().length + this.genders().length + this.sizes().length + this.colors().length + (this.maxPrice() === null ? 0 : 1),
  );

  constructor() {
    effect(() => {
      const slug = this.slug();
      if (!slug) return; // /shop keeps the layout's route defaults
      const cat = this.category();
      const path = `/category/${slug}`;
      if (!cat) return this.seo.notFound(path);
      this.seo.set({ title: `${cat.title} | عروبة`, description: `${cat.title} من عروبة. ${cat.intro}`, path, image: cat.image });
    });
  }

  protected toggle<T>(list: { (): T[]; update(fn: (v: T[]) => T[]): void }, value: T): void {
    list.update((v) => (v.includes(value) ? v.filter((x) => x !== value) : [...v, value]));
  }

  protected setMaxPrice(value: string): void {
    const n = Number(value);
    this.maxPrice.set(n >= this.priceCeiling() ? null : n);
  }

  protected clearFilters(): void {
    this.types.set([]);
    this.genders.set([]);
    this.sizes.set([]);
    this.colors.set([]);
    this.maxPrice.set(null);
  }
}
