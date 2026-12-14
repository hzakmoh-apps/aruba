import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GENDER_LABELS, TYPE_LABELS } from '../../core/data/catalog.data';
import { Product } from '../../core/models/product.model';
import { CartService } from '../../core/services/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { stockOf, totalStock } from '../../core/utils/catalog-query';
import { EgpPipe } from '../pipes/egp.pipe';
import { Icon } from './icon';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, Icon, EgpPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCard {
  private cart = inject(CartService);
  protected wishlist = inject(WishlistService);

  readonly product = input.required<Product>();
  readonly eager = input(false);

  protected readonly picking = signal(false);
  protected readonly saved = computed(() => this.wishlist.has(this.product().id));
  protected readonly discount = computed(() => {
    const { price, oldPrice } = this.product();
    return oldPrice ? Math.round((1 - price / oldPrice) * 100) : 0;
  });
  protected readonly soldOut = computed(() => totalStock(this.product()) === 0);
  /** Quick add uses the first colour, so only its in-stock sizes are offered. */
  protected readonly quickSizes = computed(() => {
    const p = this.product();
    return p.sizes.map((size) => ({ size, inStock: stockOf(p, p.colors[0].name, size) > 0 }));
  });
  protected readonly meta = computed(
    () => `${TYPE_LABELS[this.product().type]}، ${GENDER_LABELS[this.product().gender]}`,
  );

  protected addSize(size: number): void {
    this.cart.add(this.product(), size, this.product().colors[0]);
    this.picking.set(false);
  }
}
