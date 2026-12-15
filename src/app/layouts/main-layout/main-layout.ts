import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HeroTone } from '../../core/services/hero-tone';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { CATEGORIES } from '../../core/data/catalog.data';
import { CartService, FREE_SHIPPING_FROM } from '../../core/services/cart.service';
import { SeoService } from '../../core/services/seo.service';
import { ToastService } from '../../core/services/toast.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { Icon } from '../../shared/components/icon';
import { EgpPipe } from '../../shared/pipes/egp.pipe';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, EgpPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
  host: {
    '(document:keydown.escape)': 'closeAll()',
    '(window:scroll)': 'onScroll()',
  },
})
export class MainLayout {
  private router = inject(Router);
  private seo = inject(SeoService);
  protected cart = inject(CartService);
  protected wishlist = inject(WishlistService);
  protected toast = inject(ToastService);

  protected readonly freeShippingFrom = FREE_SHIPPING_FROM;
  protected readonly genders = CATEGORIES.filter((c) => c.kind === 'gender');
  protected readonly types = CATEGORIES.filter((c) => c.kind === 'type');
  protected readonly categories = CATEGORIES;

  protected readonly menuOpen = signal(false);
  protected readonly searchOpen = signal(false);
  protected readonly megaOpen = signal(false);
  protected readonly scrolled = signal(false);
  protected readonly heroTone = inject(HeroTone);
  private searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  /** On the home page the header floats transparently over the hero until the user scrolls or opens a panel. */
  protected readonly overlay = computed(
    () => this.url().split(/[?#]/)[0] === '/' && !this.scrolled() && !this.megaOpen() && !this.searchOpen() && !this.menuOpen(),
  );

  constructor() {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe((e) => {
        this.closeAll();
        // Defaults from the route; product/category/404 pages refine these in their own effects.
        let route = this.router.routerState.snapshot.root;
        while (route.firstChild) route = route.firstChild;
        this.seo.set({ title: route.title ?? 'عروبة', path: e.urlAfterRedirects, noindex: !!route.data['noindex'] });
      });
  }

  protected toggleSearch(): void {
    this.searchOpen.update((v) => !v);
    this.menuOpen.set(false);
    this.megaOpen.set(false);
    if (this.searchOpen()) setTimeout(() => this.searchInput()?.nativeElement.focus());
  }

  protected submitSearch(query: string): void {
    const q = query.trim();
    if (q) this.router.navigate(['/search'], { queryParams: { q } });
  }

  protected onScroll(): void {
    this.scrolled.set(window.scrollY > 24);
  }

  protected closeAll(): void {
    this.menuOpen.set(false);
    this.searchOpen.set(false);
    this.megaOpen.set(false);
  }
}
