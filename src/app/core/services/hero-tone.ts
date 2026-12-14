import { Injectable, signal } from '@angular/core';

/** Whether the hero slide currently under the transparent header is light, so the header switches to dark text. */
@Injectable({ providedIn: 'root' })
export class HeroTone {
  readonly light = signal(false);
}
