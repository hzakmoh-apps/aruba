import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-product-grid-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="product-grid" aria-busy="true" aria-label="جارٍ تحميل المنتجات">
      @for (i of slots(); track i) {
        <div>
          <div class="skeleton" style="aspect-ratio: 4/5"></div>
          <div class="skeleton" style="height: 14px; width: 70%; margin-top: 14px"></div>
          <div class="skeleton" style="height: 12px; width: 40%; margin-top: 8px"></div>
        </div>
      }
    </div>
  `,
})
export class ProductGridSkeleton {
  readonly count = input(8);
  protected readonly slots = computed(() => Array.from({ length: this.count() }, (_, i) => i));
}
