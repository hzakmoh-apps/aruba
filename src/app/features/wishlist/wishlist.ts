import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProductService } from '../../core/services/product.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { Breadcrumb } from '../../shared/components/breadcrumb';
import { EmptyState } from '../../shared/components/empty-state';
import { ProductCard } from '../../shared/components/product-card';
import { ProductGridSkeleton } from '../../shared/components/product-grid-skeleton';

@Component({
  selector: 'app-wishlist',
  imports: [Breadcrumb, EmptyState, ProductCard, ProductGridSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container page">
      <app-breadcrumb [items]="[{ label: 'المفضلة' }]" />
      <h1>المفضلة</h1>
      @if (items(); as list) {
        @if (list.length) {
          <p class="lead">{{ list.length }} منتج محفوظ. اختر المقاس من "إضافة سريعة" لنقل أي منتج إلى السلة.</p>
          <div class="product-grid">
            @for (p of list; track p.id) {
              <app-product-card [product]="p" />
            }
          </div>
        } @else {
          <app-empty-state icon="heart" title="لا توجد منتجات محفوظة"
                           text="اضغط على القلب فوق أي منتج لحفظه هنا والرجوع إليه لاحقاً."
                           actionLabel="تصفح المنتجات" actionLink="/shop" />
        }
      } @else {
        <app-product-grid-skeleton [count]="4" />
      }
    </div>
  `,
  styles: `
    .page { padding-block-start: var(--space-5); }
    h1 { margin-block: var(--space-4) var(--space-2); font-size: var(--fs-2xl); }
    .lead { color: var(--ink-muted); margin-block-end: var(--space-6); }
  `,
})
export class Wishlist {
  private wishlist = inject(WishlistService);
  private all = toSignal(inject(ProductService).getAll());
  // Keep the order in which items were saved, newest first.
  protected readonly items = computed(() => {
    const all = this.all();
    return all && [...this.wishlist.ids()].reverse().map((id) => all.find((p) => p.id === id)).filter((p) => !!p);
  });
}
