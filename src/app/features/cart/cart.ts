import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService, FREE_SHIPPING_FROM, maxQtyFor } from '../../core/services/cart.service';
import { Breadcrumb } from '../../shared/components/breadcrumb';
import { EmptyState } from '../../shared/components/empty-state';
import { Icon } from '../../shared/components/icon';
import { EgpPipe } from '../../shared/pipes/egp.pipe';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, Breadcrumb, EmptyState, Icon, EgpPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cart.html',
  styleUrl: './cart.scss',
})
export class Cart {
  protected cart = inject(CartService);
  protected readonly maxQtyFor = maxQtyFor;
  protected readonly toFreeShipping = computed(() => Math.max(0, FREE_SHIPPING_FROM - this.cart.subtotal()));
  protected readonly shippingProgress = computed(() => Math.min(100, Math.round((this.cart.subtotal() / FREE_SHIPPING_FROM) * 100)));
}
