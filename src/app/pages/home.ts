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
      const displacement = story?.querySelector('feDisplacementMap');
      if (!story || !displacement) return;
      const panels = Array.from(story.querySelectorAll<HTMLElement>('[data-home-panel]'));
      const lastPanel = panels.length - 1;
      const media = gsap.matchMedia();

      media.add('(min-width: 19rem) and (min-height: 34rem)', () => {
        story.setAttribute('data-staged', '');
        let currentPanel = 0;
        panels[currentPanel].setAttribute('data-current', '');

        gsap.set(panels.slice(1), { opacity: 0 });
        gsap.set(story.querySelectorAll('[data-enter]'), { opacity: 0, y: 36 });
        const timeline = gsap.timeline({ paused: true });
        const exitStart = 0.08;
        const enterStart = 0.13;
        const enterEnd = 0.86;
        for (let index = 0; index < lastPanel; index++) {
          const outgoing = panels[index];
          const title = outgoing.querySelector('h1, h2');
          const incoming = panels[index + 1];
          const exitEnd = index + 0.66;
          timeline
            .to(
              outgoing.querySelectorAll(
                '.hero-content > :not(h1), [data-enter]:not(h2), .scene-cue',
              ),
              { opacity: 0, duration: 0.28, ease: 'power1.out' },
              index + exitStart,
            )
            .set(title, { filter: 'url(#home-text-dissolve)' }, index + exitStart)
            .fromTo(
              displacement,
              { attr: { scale: 0 } },
              { attr: { scale: 42 }, duration: 0.58, ease: 'power1.out', immediateRender: false },
              index + exitStart,
            )
            .to(
              outgoing,
              { opacity: 0, y: -38, duration: 0.58, ease: 'power1.inOut' },
              index + exitStart,
            )
            .set(title, { filter: 'none' }, exitEnd)
            .to(incoming, { opacity: 1, duration: 0.4, ease: 'power1.out' }, index + enterStart)
            .to(
              incoming.querySelectorAll('[data-enter]'),
              { opacity: 1, y: 0, duration: 0.49, stagger: 0.06, ease: 'power2.out' },
              index + enterStart,
            );
        }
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
          if (index === -1) return;
          const time = timeline.time();
          if (time < index - (1 - enterEnd) || time > index + exitStart) showPanel(index);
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
