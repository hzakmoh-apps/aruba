import { Injectable, computed, inject } from '@angular/core';
import { Product } from '../models/product.model';
import { persistedSignal } from './storage';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private toast = inject(ToastService);
  readonly ids = persistedSignal<string[]>('aruba.wishlist', []);
  readonly count = computed(() => this.ids().length);

  has(id: string): boolean {
    return this.ids().includes(id);
  }

  toggle(product: Product): void {
    if (this.has(product.id)) {
      this.ids.update((ids) => ids.filter((id) => id !== product.id));
      this.toast.show(`تمت إزالة ${product.name} من المفضلة`);
    } else {
      this.ids.update((ids) => [...ids, product.id]);
      this.toast.show(`تم حفظ ${product.name} في المفضلة`, { label: 'عرض المفضلة', url: '/wishlist' });
    }
  }
}
