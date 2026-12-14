import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container nf">
      <p class="nf__code latin" aria-hidden="true">404</p>
      <h1>يبدو أن هذه الفردة ضاعت</h1>
      <p>الصفحة التي تبحث عنها غير موجودة أو تغير رابطها. الفردة الأخرى ما زالت في انتظارك في المتجر.</p>
      <div class="nf__actions">
        <a routerLink="/" class="btn btn--primary">العودة للرئيسية</a>
        <a routerLink="/shop" class="link">تسوق كل الأحذية</a>
      </div>
    </section>
  `,
  styles: `
    .nf { display: grid; justify-items: center; text-align: center; gap: var(--space-4); padding-block: var(--space-9) var(--space-6); }
    .nf__code { font-size: clamp(6rem, 20vw, 14rem); font-weight: 200; line-height: 1; color: var(--sand); }
    h1 { font-size: var(--fs-2xl); }
    p { max-width: 44ch; color: var(--ink-muted); }
    .nf__actions { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: var(--space-5); margin-block-start: var(--space-3); }
  `,
})
export class NotFound {
  constructor() {
    const seo = inject(SeoService);
    const router = inject(Router);
    // Runs after the layout's per-navigation defaults, so the 404 status and noindex win.
    effect(() => seo.notFound(router.url));
  }
}
