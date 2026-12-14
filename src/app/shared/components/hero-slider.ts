import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeroSlide } from '../../core/data/catalog.data';
import { HeroTone } from '../../core/services/hero-tone';
import { Swipe } from '../directives/drag';
import { Icon } from './icon';

@Component({
  selector: 'app-hero-slider',
  imports: [RouterLink, Icon, Swipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero-slider.html',
  styleUrl: './hero-slider.scss',
  host: {
    '(mouseenter)': 'hovering.set(true)',
    '(mouseleave)': 'hovering.set(false)',
    '(focusin)': 'hovering.set(true)',
    '(focusout)': 'hovering.set(false)',
    '(keydown.arrowleft)': 'next()',
    '(keydown.arrowright)': 'prev()',
  },
})
export class HeroSlider {
  readonly slides = input.required<HeroSlide[]>();

  protected readonly active = signal(0);
  protected readonly hovering = signal(false);
  protected readonly userPaused = signal(false);
  /** Autoplay only starts in the browser, after hydration, and never with reduced motion. */
  protected readonly autoplay = signal(false);
  /** The active bar's CSS fill animation is the timer: it pauses on hover and advances on animationend. */
  protected readonly running = computed(() => this.autoplay() && !this.userPaused());
  protected readonly counter = computed(() => `${this.pad(this.active() + 1)} / ${this.pad(this.slides().length)}`);

  /** Light slides (the cream artwork) need the overlay header in dark text. */
  protected readonly light = computed(() => this.slides()[this.active()]?.variant === 'art');

  constructor() {
    const tone = inject(HeroTone);
    effect(() => tone.light.set(this.light()));
    inject(DestroyRef).onDestroy(() => tone.light.set(false));

    afterNextRender(() => {
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) this.autoplay.set(true);
    });
  }

  protected next(): void {
    this.active.update((i) => (i + 1) % this.slides().length);
  }

  protected prev(): void {
    this.active.update((i) => (i - 1 + this.slides().length) % this.slides().length);
  }

  protected goTo(i: number): void {
    this.active.set(i);
  }

  private pad(n: number): string {
    return String(n).padStart(2, '0');
  }
}
