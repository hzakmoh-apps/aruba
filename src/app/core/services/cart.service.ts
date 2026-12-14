import { Injectable, computed, inject } from '@angular/core';
import { CartItem, Product, ProductColor } from '../models/product.model';
import { findVariant } from '../utils/catalog-query';
import { persistedSignal } from './storage';
import { ToastService } from './toast.service';

export const FREE_SHIPPING_FROM = 1500;
export const SHIPPING_FEE = 60;
export const MAX_QTY = 10;

/** Most a customer may hold of one variant: the per-order cap or what's in stock. */
export const maxQtyFor = (stock: number) => Math.min(MAX_QTY, stock);

@Injectable({ providedIn: 'root' })
export class CartService {
  private toast = inject(ToastService);
  // v2: lines are keyed by variant SKU and carry stock; older saved carts are ignored.
  readonly items = persistedSignal<CartItem[]>('aruba.cart.v2', []);

  readonly count = computed(() => this.items().reduce((n, i) => n + i.qty, 0));
  readonly subtotal = computed(() => this.items().reduce((sum, i) => sum + i.price * i.qty, 0));
  readonly shipping = computed(() =>
    this.subtotal() === 0 || this.subtotal() >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE,
  );
  readonly total = computed(() => this.subtotal() + this.shipping());

  /** Quantity of this exact variant already in the cart. */
  qtyOf(sku: string): number {
    return this.items().find((i) => i.sku === sku)?.qty ?? 0;
  }

  add(product: Product, size: number, color: ProductColor, qty = 1): void {
    const variant = findVariant(product, color.name, size);
    if (!variant || variant.stock < 1) {
      this.toast.show(`مقاس ${size} باللون ${color.name} غير متوفر حالياً`);
      return;
    }
    const limit = maxQtyFor(variant.stock);
    const inCart = this.qtyOf(variant.sku);
    const addable = Math.min(qty, limit - inCart);
    if (addable < 1) {
      this.toast.show(`لديك بالفعل أقصى كمية متاحة من هذا المقاس (${limit})`, { label: 'عرض السلة', url: '/cart' });
      return;
    }

    this.items.update((items) =>
      inCart
        ? items.map((i) => (i.sku === variant.sku ? { ...i, qty: i.qty + addable, stock: variant.stock } : i))
        : [
            ...items,
            { sku: variant.sku, productId: product.id, slug: product.slug, name: product.name, image: product.images[0],
              price: product.price, size, color, qty: addable, stock: variant.stock },
          ],
    );
    const capped = addable < qty ? ` (المتاح ${addable} فقط)` : '';
    this.toast.show(`تمت إضافة ${product.name} (مقاس ${size}) إلى السلة${capped}`, { label: 'عرض السلة', url: '/cart' });
  }

  setQty(sku: string, qty: number): void {
    if (qty < 1) return this.remove(sku);
    this.items.update((items) => items.map((i) => (i.sku === sku ? { ...i, qty: Math.min(maxQtyFor(i.stock), qty) } : i)));
  }

  remove(sku: string): void {
    const item = this.items().find((i) => i.sku === sku);
    this.items.update((items) => items.filter((i) => i.sku !== sku));
    if (item) this.toast.show(`تمت إزالة ${item.name} من السلة`);
  }

  clear(): void {
    this.items.set([]);
  }
}
