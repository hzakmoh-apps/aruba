import { DOCUMENT, Directive, ElementRef, inject, output, signal } from '@angular/core';

const MOVED_PX = 6;

/** Swallows the click that ends a drag, so releasing over a link doesn't navigate. Runs in the capture phase, before RouterLink. */
function blockClickAfterDrag(el: HTMLElement, dragged: () => boolean): void {
  el.addEventListener('click', (e) => {
    if (!dragged()) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);
}

/**
 * Mouse drag-to-scroll for a horizontal overflow container (touch already scrolls natively).
 * Scroll snapping is suspended while dragging, then restored so the rail settles on a card.
 */
@Directive({
  selector: '[appDragScroll]',
  host: {
    class: 'drag-scroll',
    '[class.is-dragging]': 'dragging()',
    '(pointerdown)': 'down($event)',
    '(pointermove)': 'move($event)',
    '(pointerup)': 'up($event)',
    '(pointercancel)': 'up($event)',
    '(dragstart)': '$event.preventDefault()',
  },
})
export class DragScroll {
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly dragging = signal(false);
  private start: { x: number; scroll: number; id: number } | null = null;
  private moved = false;

  constructor() {
    blockClickAfterDrag(this.el, () => this.moved);
  }

  protected down(e: PointerEvent): void {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    this.start = { x: e.clientX, scroll: this.el.scrollLeft, id: e.pointerId };
    this.moved = false;
  }

  protected move(e: PointerEvent): void {
    if (!this.start) return;
    const dx = e.clientX - this.start.x;
    if (!this.moved && Math.abs(dx) < MOVED_PX) return;
    if (!this.moved) {
      this.moved = true;
      this.dragging.set(true);
      this.el.setPointerCapture(this.start.id);
    }
    // Works for LTR and RTL: in RTL scrollLeft runs from 0 to negative, in the same direction as the drag.
    this.el.scrollLeft = this.start.scroll - dx;
  }

  protected up(e: PointerEvent): void {
    if (!this.start) return;
    if (this.el.hasPointerCapture(e.pointerId)) this.el.releasePointerCapture(e.pointerId);
    this.start = null;
    this.dragging.set(false);
    // `moved` stays true until the click that follows this pointerup has been swallowed.
    setTimeout(() => (this.moved = false));
  }
}

/**
 * Swipe/grab gesture for slide-based carousels, with mouse and touch.
 * Exposes the live offset as `--drag-x` so the slide can follow the pointer, and emits `next` / `prev` past a threshold.
 * Reading direction is RTL: dragging toward the right reveals the next slide.
 */
@Directive({
  selector: '[appSwipe]',
  host: {
    class: 'swipeable',
    '[class.is-dragging]': 'dragging()',
    '(pointerdown)': 'down($event)',
    '(pointermove)': 'move($event)',
    '(pointerup)': 'up($event, true)',
    '(pointercancel)': 'up($event, false)',
    '(dragstart)': '$event.preventDefault()',
  },
})
export class Swipe {
  readonly next = output<void>();
  readonly prev = output<void>();

  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private doc = inject(DOCUMENT);
  protected readonly dragging = signal(false);
  private start: { x: number; y: number; id: number } | null = null;
  private moved = false;

  constructor() {
    blockClickAfterDrag(this.el, () => this.moved);
  }

  protected down(e: PointerEvent): void {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // Let buttons inside the carousel (arrows, dots) keep their own click.
    if ((e.target as Element).closest('button')) return;
    this.start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    this.moved = false;
  }

  protected move(e: PointerEvent): void {
    if (!this.start) return;
    const dx = e.clientX - this.start.x;
    if (!this.moved) {
      if (Math.abs(dx) < MOVED_PX) return;
      // A mostly vertical touch is a page scroll; let the browser have it.
      if (Math.abs(e.clientY - this.start.y) > Math.abs(dx)) return void (this.start = null);
      this.moved = true;
      this.dragging.set(true);
      this.el.setPointerCapture(this.start.id);
      this.doc.getSelection()?.removeAllRanges();
    }
    this.el.style.setProperty('--drag-x', `${dx}px`);
  }

  protected up(e: PointerEvent, commit: boolean): void {
    if (!this.start) return;
    const dx = e.clientX - this.start.x;
    if (this.el.hasPointerCapture(e.pointerId)) this.el.releasePointerCapture(e.pointerId);
    this.start = null;
    this.el.style.removeProperty('--drag-x');
    this.dragging.set(false);
    if (commit && this.moved && Math.abs(dx) > Math.min(80, this.el.clientWidth * 0.12)) {
      dx > 0 ? this.next.emit() : this.prev.emit();
    }
    setTimeout(() => (this.moved = false));
  }
}
