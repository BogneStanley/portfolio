import { DOCUMENT } from '@angular/common';
import { afterNextRender, computed, DestroyRef, inject, Service, signal } from '@angular/core';

@Service()
export class MotionPreference {
  private readonly document = inject(DOCUMENT);
  private readonly destroy = inject(DestroyRef);
  private readonly system = signal(false);
  private readonly value = signal(false);
  private readonly key = 'portfolio.reducedMotion';
  readonly requested = this.value.asReadonly();
  readonly reduced = computed(() => this.system() || this.requested());

  constructor() {
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!view) return;
      try {
        const saved = view.localStorage.getItem(this.key);
        const previous: unknown = JSON.parse(
          view.localStorage.getItem('portfolio.preferences.v1') ?? 'null',
        );
        this.value.set(
          saved === null
            ? !!previous &&
                typeof previous === 'object' &&
                'reducedMotion' in previous &&
                previous.reducedMotion === true
            : saved === 'true',
        );
      } catch {
        // The system preference also works when storage is unavailable.
      }
      const query = view.matchMedia?.('(prefers-reduced-motion: reduce)');
      if (!query) return;
      const update = () => this.system.set(query.matches);
      update();
      query.addEventListener('change', update);
      this.destroy.onDestroy(() => query.removeEventListener('change', update));
    });
  }

  toggle(): void {
    this.value.update((value) => !value);
    try {
      this.document.defaultView?.localStorage.setItem(this.key, String(this.requested()));
    } catch {
      // Keep the preference for the current visit.
    }
  }
}
