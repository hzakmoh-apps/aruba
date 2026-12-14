import { DOCUMENT, PLATFORM_ID, WritableSignal, afterNextRender, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * A signal restored from and saved to localStorage. Must be created in an injection context.
 *
 * SSR: the server has no storage, so it renders `initial`. On a server-rendered page the browser
 * must first hydrate that same markup, so the saved value is applied only after the first render;
 * on client-only routes it is read immediately.
 */
export function persistedSignal<T>(key: string, initial: T): WritableSignal<T> {
  const state = signal<T>(initial);
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return state;

  let loaded = false;
  const load = () => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) state.set(JSON.parse(raw) as T);
    } catch {
      // Corrupt or unavailable storage: keep the initial value.
    }
    loaded = true;
  };

  const serverRendered = inject(DOCUMENT).querySelector('[ng-server-context]') !== null;
  if (serverRendered) afterNextRender(load);
  else load();

  effect(() => {
    const value = state();
    if (!loaded) return; // don't overwrite saved data with `initial` before it has been read
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Private mode / quota: keep working in memory.
    }
  });
  return state;
}
