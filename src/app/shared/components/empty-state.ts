import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon, IconName } from './icon';

@Component({
  selector: 'app-empty-state',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="empty">
      <span class="empty__icon"><app-icon [name]="icon()" [size]="30" /></span>
      <h2>{{ title() }}</h2>
      <p>{{ text() }}</p>
      @if (actionLabel()) {
        <a class="btn btn--primary" [routerLink]="actionLink()">{{ actionLabel() }}</a>
      }
      <ng-content />
    </div>
  `,
  styles: `
    .empty {
      display: grid;
      justify-items: center;
      gap: var(--space-4);
      text-align: center;
      padding: var(--space-8) var(--space-4);
      max-width: 34rem;
      margin-inline: auto;
    }
    .empty__icon {
      display: grid;
      place-items: center;
      width: 72px;
      height: 72px;
      border: 1px solid var(--line);
      border-radius: 50%;
      color: var(--brown);
    }
    h2 { font-size: var(--fs-xl); }
    p { color: var(--ink-muted); }
  `,
})
export class EmptyState {
  readonly icon = input<IconName>('bag');
  readonly title = input.required<string>();
  readonly text = input('');
  readonly actionLabel = input('');
  readonly actionLink = input('/shop');
}
