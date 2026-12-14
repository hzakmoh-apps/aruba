import { ChangeDetectionStrategy, Component, ElementRef, input, viewChild } from '@angular/core';
import { Product } from '../../core/models/product.model';
import { DragScroll } from '../directives/drag';
import { Icon } from './icon';
import { ProductCard } from './product-card';
import { ProductGridSkeleton } from './product-grid-skeleton';

/** Horizontally scrolling row of product cards with step buttons. */
@Component({
  selector: 'app-product-rail',
  imports: [DragScroll, Icon, ProductCard, ProductGridSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rail-head">
      <ng-content />
      <div class="rail-nav">
        <button type="button" class="rail-btn rail-btn--prev" (click)="step(-1)" aria-label="المنتجات السابقة">
          <app-icon name="chevron-left" [size]="20" />
        </button>
        <button type="button" class="rail-btn" (click)="step(1)" aria-label="المنتجات التالية">
          <app-icon name="chevron-left" [size]="20" />
        </button>
      </div>
    </div>
    @if (products(); as list) {
      <div class="rail" #rail appDragScroll tabindex="0" [attr.aria-label]="label()">
        @for (p of list; track p.id) {
          <app-product-card [product]="p" />
        }
      </div>
    } @else {
      <app-product-grid-skeleton [count]="4" />
    }
  `,
  styles: `
    :host { display: block; }
    .rail-head { display: flex; align-items: end; justify-content: space-between; gap: var(--space-4); margin-block-end: var(--space-6); }
    .rail-nav { display: flex; gap: var(--space-2); flex: none; }
    .rail-btn {
      display: grid; place-items: center; flex: none; width: 48px; height: 48px;
      border: 1px solid var(--chocolate); border-radius: 50%; transition: background-color 0.2s, color 0.2s;
      &:hover { background: var(--chocolate); color: var(--cream); }
    }
    .rail-btn--prev app-icon { transform: scaleX(-1); }
    .rail {
      display: grid; grid-auto-flow: column; grid-auto-columns: minmax(250px, calc((100% - 3 * var(--space-4)) / 4));
      gap: var(--space-4); overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none;
      padding-block-end: var(--space-2);
      > * { scroll-snap-align: start; }
      &::-webkit-scrollbar { display: none; }
      @media (hover: hover) and (pointer: fine) { cursor: grab; }
      &.is-dragging { cursor: grabbing; scroll-snap-type: none; user-select: none; }
      img { -webkit-user-drag: none; }
    }
    @media (max-width: 760px) {
      .rail { grid-auto-columns: 72%; margin-inline: calc(-1 * var(--gutter)); padding-inline: var(--gutter); scroll-padding-inline: var(--gutter); }
      .rail-nav { display: none; }
    }
  `,
})
export class ProductRail {
  readonly products = input<ReadonlyArray<Product> | undefined>();
  readonly label = input('منتجات');
  private rail = viewChild<ElementRef<HTMLElement>>('rail');

  /** dir 1 = forward. In RTL, forward scrolling moves toward negative scrollLeft. */
  protected step(dir: 1 | -1): void {
    const el = this.rail()?.nativeElement;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === 'rtl';
    el.scrollBy({ left: el.clientWidth * 0.8 * dir * (rtl ? -1 : 1), behavior: 'smooth' });
  }
}
