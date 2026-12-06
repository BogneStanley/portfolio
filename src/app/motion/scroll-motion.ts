import { afterNextRender, effect, ElementRef, inject, signal } from '@angular/core';
import { MotionPreference } from './motion-preference';

interface ScrollScene {
  host: HTMLElement;
  gsap: typeof import('gsap').gsap;
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger;
}

export function useScrollMotion(setup: (scene: ScrollScene) => void | (() => void)): void {
  const element = inject<ElementRef<HTMLElement>>(ElementRef);
  const preferences = inject(MotionPreference);
  const ready = signal(false);
  afterNextRender(() => ready.set(true));

  effect((onCleanup) => {
    if (!ready() || preferences.reduced()) return;

    let canceled = false;
    let teardown: (() => void) | undefined;
    onCleanup(() => {
      canceled = true;
      teardown?.();
    });

    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (canceled) return;
        gsap.registerPlugin(ScrollTrigger);
        const host = element.nativeElement;
        let cleanup: void | (() => void);
        const context = gsap.context(() => {
          cleanup = setup({ gsap, host, ScrollTrigger });
        }, host);
        teardown = () => {
          cleanup?.();
          context.revert();
        };
      })
      .catch(() => {
        // The static layout remains available if motion cannot start.
      });
  });
}

export function revealSections({ host, gsap }: ScrollScene): void {
  for (const section of host.querySelectorAll<HTMLElement>('[data-reveal]')) {
    if (section.getBoundingClientRect().top < window.innerHeight * 0.8) continue;
    gsap.from(section, {
      y: 34,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: { trigger: section, start: 'top 89%', once: true },
    });
  }
}
