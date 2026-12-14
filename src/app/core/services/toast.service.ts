import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
  link?: { label: string; url: string };
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private nextId = 1;

  show(message: string, link?: Toast['link']): void {
    const toast = { id: this.nextId++, message, link };
    this.toasts.update((list) => [...list.slice(-2), toast]);
    setTimeout(() => this.dismiss(toast.id), 3200);
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
