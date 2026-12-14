import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DragScroll } from '../directives/drag';

/** Brand device: a foot-measuring scale. Each size jumps to the shop filtered by that size. */
@Component({
  selector: 'app-size-ruler',
  imports: [RouterLink, DragScroll],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="ruler" [attr.aria-label]="label()">
      <span class="ruler__label">{{ label() }}</span>
      <ol class="ruler__scale" appDragScroll>
        @for (s of sizes(); track s) {
          <li>
            <a routerLink="/shop" [queryParams]="{ size: s }" [attr.aria-label]="'تسوق مقاس ' + s">
              <span class="ruler__ticks" aria-hidden="true"></span>
              <span class="ruler__num">{{ s }}</span>
            </a>
          </li>
        }
      </ol>
    </nav>
  `,
  styleUrl: './size-ruler.scss',
})
export class SizeRuler {
  readonly sizes = input([36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46]);
  readonly label = input('تسوق حسب مقاسك');
}
