import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { photo } from '../../core/data/catalog.data';

/** Shared frame for auth screens: a photo half and a form half. */
@Component({
  selector: 'app-auth-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shell">
      <div class="shell__media">
        <img [src]="image()" alt="" width="1000" height="1250" />
        <p class="shell__quote">{{ quote() }}</p>
      </div>
      <div class="shell__body">
        <h1>{{ heading() }}</h1>
        <p class="shell__sub">{{ sub() }}</p>
        <ng-content />
      </div>
    </div>
  `,
  styleUrl: './auth.scss',
})
export class AuthShell {
  readonly heading = input.required<string>();
  readonly sub = input('');
  readonly quote = input('حذاء جيد يأخذك إلى أماكن جيدة.');
  readonly image = input(photo('1449505278894-297fdb3edbc1', 1000, 1250));
}
