import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CATEGORIES, HERO_SLIDES, photo } from '../../core/data/catalog.data';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { sortProducts } from '../../core/utils/catalog-query';
import { HeroSlider } from '../../shared/components/hero-slider';
import { ProductCard } from '../../shared/components/product-card';
import { ProductGridSkeleton } from '../../shared/components/product-grid-skeleton';
import { ProductRail } from '../../shared/components/product-rail';
import { SizeRuler } from '../../shared/components/size-ruler';
import { EgpPipe } from '../../shared/pipes/egp.pipe';

@Component({
  selector: 'app-home',
  imports: [RouterLink, ReactiveFormsModule, HeroSlider, ProductCard, ProductGridSkeleton, ProductRail, SizeRuler, EgpPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private toast = inject(ToastService);
  private products = toSignal(inject(ProductService).getAll());

  protected readonly slides = HERO_SLIDES;
  protected readonly collectionImage = photo('1608256246200-53e635b5b65f', 2000, 1100);
  protected readonly categories = CATEGORIES;

  /** Products per category, for the tile captions. */
  protected readonly counts = computed(() => {
    const list = this.products() ?? [];
    return Object.fromEntries(
      CATEGORIES.map((c) => [
        c.slug,
        list.filter((p) => (c.kind === 'type' ? p.type === c.value : p.gender === c.value || p.gender === 'unisex')).length,
      ]),
    );
  });

  protected readonly newArrivals = computed(() => {
    const list = this.products();
    return list && sortProducts(list.filter((p) => p.isNew), 'newest');
  });
  protected readonly bestSellers = computed(() => {
    const list = this.products();
    return list && sortProducts(list, 'best-selling').slice(0, 5);
  });

  protected readonly email = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] });

  protected subscribe(): void {
    if (this.email.invalid) {
      this.email.markAsTouched();
      return;
    }
    // shortcut: no newsletter backend yet; POST the email to the mailing-list API when it exists.
    this.toast.show('تم الاشتراك. ستصلك أول رسالة مع إطلاق المجموعة القادمة.');
    this.email.reset();
  }
}
