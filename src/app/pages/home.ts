import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, Scroll } from '@angular/router';
import { FEATURED_PROJECTS, PROFILE, PROJECT_CATEGORIES } from '../data/portfolio';
import { ProjectMedia } from '../components/project-media';
import { useScrollMotion } from '../motion/scroll-motion';

@Component({
  imports: [RouterLink, ProjectMedia],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomePage {
  protected readonly profile = PROFILE;
  protected readonly selected = FEATURED_PROJECTS.slice(0, 2);
  protected readonly categories = PROJECT_CATEGORIES;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  constructor() {
    useScrollMotion(({ host, gsap, ScrollTrigger }) => {
      const story = host.querySelector<HTMLElement>('.home-story');
      if (!story) return;
      const panels = Array.from(story.querySelectorAll<HTMLElement>('[data-home-panel]'));
      const lastPanel = panels.length - 1;
      const media = gsap.matchMedia();

      media.add('(min-width: 19rem) and (min-height: 34rem)', () => {
        story.setAttribute('data-staged', '');
        let currentPanel = 0;
        panels[currentPanel].setAttribute('data-current', '');

        gsap.set(panels.slice(1), { opacity: 0, y: 44, scale: 0.985 });
        const timeline = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } });
        const exitStart = 0.12;
        const enterStart = 0.34;
        const enterDuration = 0.48;
        for (let index = 0; index < lastPanel; index++) {
          timeline
            .to(
              panels[index],
              { opacity: 0, y: -46, scale: 0.985, duration: 0.43 },
              index + exitStart,
            )
            .to(
              panels[index + 1],
              { opacity: 1, y: 0, scale: 1, duration: enterDuration },
              index + enterStart,
            );
        }
        const enterEnd = enterStart + enterDuration;
        timeline.to({}, { duration: 1 - enterEnd }, lastPanel - 1 + enterEnd);

        const trigger = ScrollTrigger.create({
          trigger: story,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          animation: timeline,
          snap: {
            delay: 0.22,
            duration: { min: 0.24, max: 0.45 },
            ease: 'power2.out',
            inertia: false,
            snapTo: (progress, trigger) => {
              const position = progress * lastPanel;
              const from = Math.floor(position);
              const phase = position - from;
              // A pause during a transition should end on a readable scene.
              if (phase <= exitStart || phase >= enterEnd) return progress;
              return (from + (trigger?.direction === -1 ? 0 : 1)) / lastPanel;
            },
          },
          onUpdate: ({ progress }) => {
            const nextPanel = Math.round(progress * lastPanel);
            if (nextPanel === currentPanel) return;
            panels[currentPanel].removeAttribute('data-current');
            panels[nextPanel].setAttribute('data-current', '');
            currentPanel = nextPanel;
          },
        });
        trigger.refresh();

        const showPanel = (index: number): void => {
          const offset = (trigger.end - trigger.start) * (index / lastPanel);
          trigger.getTween(true)?.kill?.();
          window.scrollTo({ top: index === 0 ? 0 : trigger.start + offset, behavior: 'instant' });
          trigger.update();
        };

        const findPanel = (anchor: string) => panels.findIndex((panel) => panel.id === anchor);
        const onFocus = ({ target }: FocusEvent): void => {
          if (!(target instanceof HTMLElement)) return;
          const index = findPanel(target.closest<HTMLElement>('[data-home-panel]')?.id ?? '');
          if (index !== -1 && getComputedStyle(panels[index]).opacity !== '1') showPanel(index);
        };

        story.addEventListener('focusin', onFocus);
        const scrollEvents = this.router.events.subscribe((event) => {
          if (!(event instanceof Scroll) || !event.anchor || event.position) return;
          const index = findPanel(event.anchor);
          if (index !== -1) showPanel(index);
        });

        const initialPanel = findPanel(this.route.snapshot.fragment ?? '');
        if (initialPanel !== -1) showPanel(initialPanel);

        return () => {
          scrollEvents.unsubscribe();
          story.removeEventListener('focusin', onFocus);
          panels[currentPanel].removeAttribute('data-current');
          story.removeAttribute('data-staged');
        };
      });

      return () => media.revert();
    });
  }
}
