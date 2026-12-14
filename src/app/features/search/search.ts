import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { CATEGORIES, GENDER_LABELS, TYPE_LABELS } from '../../core/data/catalog.data';
import { ProductService } from '../../core/services/product.service';
import { matchesQuery } from '../../core/utils/catalog-query';
import { EmptyState } from '../../shared/components/empty-state';
import { Icon } from '../../shared/components/icon';
import { ProductCard } from '../../shared/components/product-card';
import { ProductGridSkeleton } from '../../shared/components/product-grid-skeleton';

const SUGGESTIONS = ['بوت جلد', 'سنيكرز أبيض', 'كعب أسود', 'صندل', 'عسلي'];

@Component({
  selector: 'app-search',
  imports: [RouterLink, EmptyState, Icon, ProductCard, ProductGridSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search.html',
  styleUrl: './search.scss',
})
export class Search {
  private router = inject(Router);
  private all = toSignal(inject(ProductService).getAll());

  readonly q = input<string>('');
  protected readonly suggestions = SUGGESTIONS;
  protected readonly categories = CATEGORIES;
  protected readonly query = computed(() => (this.q() ?? '').trim());

  protected readonly results = computed(() => {
    const all = this.all();
    const q = this.query();
    if (!all || !q) return all && [];
    return all.filter((p) => matchesQuery(p, q, [TYPE_LABELS[p.type], GENDER_LABELS[p.gender]]));
  });

  protected search(value: string): void {
    this.router.navigate([], { queryParams: { q: value || null }, replaceUrl: true });
  }
}
