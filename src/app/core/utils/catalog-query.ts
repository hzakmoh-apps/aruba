import type { Gender, Product, ProductType } from '../models/product.model';

export type SortKey = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'best-selling';

export interface ProductFilters {
  types: ProductType[];
  genders: Gender[];
  sizes: number[];
  colors: string[];
  maxPrice: number | null;
}

/** Folds Arabic letter variants and diacritics so "احذيه" matches "أحذية". */
export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

/** Every word of the query must appear somewhere in the product's searchable text. */
export function matchesQuery(product: Product, query: string, extraTerms: string[] = []): boolean {
  const words = normalizeArabic(query).split(/\s+/).filter(Boolean);
  if (!words.length) return false;
  const haystack = normalizeArabic(
    [product.name, product.description, product.sku, ...product.colors.map((c) => c.name), ...extraTerms].join(' '),
  );
  return words.every((w) => haystack.includes(w));
}

export function filterProducts(products: Product[], f: ProductFilters): Product[] {
  return products.filter(
    (p) =>
      (!f.types.length || f.types.includes(p.type)) &&
      // Unisex shoes belong in both the men's and women's results.
      (!f.genders.length || f.genders.includes(p.gender) || p.gender === 'unisex') &&
      (!f.sizes.length || f.sizes.some((s) => p.sizes.includes(s))) &&
      (!f.colors.length || p.colors.some((c) => f.colors.includes(c.name))) &&
      (f.maxPrice === null || p.price <= f.maxPrice),
  );
}

export function sortProducts(products: Product[], sort: SortKey): Product[] {
  const list = [...products];
  switch (sort) {
    case 'newest': return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case 'price-asc': return list.sort((a, b) => a.price - b.price);
    case 'price-desc': return list.sort((a, b) => b.price - a.price);
    case 'best-selling': return list.sort((a, b) => b.soldCount - a.soldCount);
    default: return list;
  }
}

export const LOW_STOCK = 3;

export function findVariant(product: Product, colorName: string, size: number) {
  return product.variants.find((v) => v.color === colorName && v.size === size);
}

/** Units on hand for one colour × size; 0 when the variant doesn't exist. */
export function stockOf(product: Product, colorName: string, size: number): number {
  return findVariant(product, colorName, size)?.stock ?? 0;
}

export function totalStock(product: Product): number {
  return product.variants.reduce((sum, v) => sum + v.stock, 0);
}
