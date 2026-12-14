import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface Crumb {
  label: string;
  link?: string;
}

@Component({
  selector: 'app-breadcrumb',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="مسار التنقل">
      <ol>
        <li><a routerLink="/">الرئيسية</a></li>
        @for (c of items(); track c.label) {
          <li>
            @if (c.link) {
              <a [routerLink]="c.link">{{ c.label }}</a>
            } @else {
              <span aria-current="page">{{ c.label }}</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: `
    ol { display: flex; flex-wrap: wrap; gap: var(--space-2); list-style: none; margin: 0; padding: 0;
      font-size: var(--fs-xs); color: var(--ink-muted); }
    li + li::before { content: '/'; margin-inline-end: var(--space-2); color: var(--sand); }
    a:hover { color: var(--ink); }
    [aria-current] { color: var(--ink); }
  `,
})
export class Breadcrumb {
  readonly items = input<Crumb[]>([]);
}
