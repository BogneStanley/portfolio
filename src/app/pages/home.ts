import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, Scroll } from '@angular/router';
import {
  FEATURED_PROJECTS,
  PROFILE,
  PROJECT_CATEGORIES,
  projectCover,
  SOCIAL_PROFILES,
} from '../data/portfolio';
import { MotionPreference } from '../motion/motion-preference';
import { useScrollMotion } from '../motion/scroll-motion';

@Component({
  selector: 'app-home',
  imports: [RouterLink, NgOptimizedImage],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomePage {
  protected readonly profile = PROFILE;
  protected readonly social = SOCIAL_PROFILES;
  protected readonly motion = inject(MotionPreference);
  protected readonly selected = FEATURED_PROJECTS.map((project) => ({
    ...project,
    image: projectCover(project),
  }));
  protected readonly categories = PROJECT_CATEGORIES;
  protected readonly technologies = [
    { name: 'Java', icon: 'java' },
    { name: 'Spring Boot', icon: 'spring' },
    { name: 'Angular', icon: 'angular' },
    { name: 'TypeScript', icon: 'typescript' },
    { name: 'Flutter', icon: 'flutter' },
    { name: 'Docker', icon: 'docker' },
  ];
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  constructor() {
    useScrollMotion(({ host, gsap, ScrollTrigger }) => {
      const story = host.querySelector<HTMLElement>('.home-story');
      if (!story) return;
      const hero = story.querySelector<HTMLElement>('.hero')!;
      const projects = story.querySelector<HTMLElement>('.selection')!;
      const contact = story.querySelector<HTMLElement>('.home-contact')!;
      const footer = story.querySelector<HTMLElement>('.home-footer')!;
      const slides = [...projects.querySelectorAll<HTMLElement>('.project-slide')];
      const panels = [hero, ...slides, contact, footer];
      const contactTime = slides.length + 1;
      const footerTime = contactTime + 1;
      const media = gsap.matchMedia();

      media.add('(min-width: 19rem) and (min-height: 34rem)', () => {
        story.setAttribute('data-staged', '');
        const heading = projects.querySelector('.selection-heading');
        const projectCue = projects.querySelector('.scene-cue');
        const heroTitle = hero.querySelector('h1');
        const displacement = story.querySelector('feDisplacementMap');
        const heroIcons = hero.querySelectorAll('.technologies li');
        const captions = slides.map((slide) => slide.querySelector('.project-caption'));
        const contactElements = contact.querySelectorAll('.contact-content > *, .scene-cue');
        const footerElements = footer.querySelectorAll('.footer-content > *');

        gsap.set(projects, { yPercent: 102, zIndex: 1 });
        gsap.set(contact, { opacity: 0, zIndex: 2 });
        gsap.set(footer, { opacity: 0, zIndex: 3 });
        gsap.set([heading, projectCue, ...captions, ...contactElements, ...footerElements], {
          opacity: 0,
          y: 24,
        });
        gsap.set(slides.slice(1), { clipPath: 'inset(0 0 0 100%)' });

        const timeline = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
        timeline
          .to(
            heroIcons,
            {
              y: (index) => (index % 2 ? -9 : 8),
              rotate: (index) => (index % 2 ? 7 : -7),
              duration: 0.42,
              stagger: 0.025,
            },
            0,
          )
          .set(heroTitle, { filter: 'url(#home-text-dissolve)' }, 0.05)
          .to(displacement, { attr: { scale: 30 }, duration: 0.64, ease: 'power1.in' }, 0.05)
          .to(hero, { opacity: 0, duration: 0.75 }, 0.06)
          .set(heroTitle, { filter: 'none' }, 0.81)
          .to(projects, { yPercent: 0, duration: 0.62, ease: 'power1.inOut' }, 0.12)
          .to([heading, projectCue], { opacity: 1, y: 0, duration: 0.21 }, 0.69)
          .to(captions[0], { opacity: 1, y: 0, duration: 0.2 }, 0.8);

        for (let index = 1; index < slides.length; index++) {
          timeline
            .to(captions[index - 1], { opacity: 0, y: 15, duration: 0.19 }, index + 0.11)
            .to(slides[index], { clipPath: 'inset(0 0 0 0%)', duration: 0.48 }, index + 0.27)
            .to(captions[index], { opacity: 1, y: 0, duration: 0.17 }, index + 0.82);
        }

        timeline
          .to(
            [heading, projectCue, captions.at(-1)],
            { opacity: 0, duration: 0.25 },
            contactTime - 0.89,
          )
          .to(contact, { opacity: 1, duration: 0.63 }, contactTime - 0.77)
          .to(
            contactElements,
            { opacity: 1, y: 0, duration: 0.27, stagger: 0.07 },
            contactTime - 0.49,
          )
          .to(contactElements, { opacity: 0, duration: 0.27 }, footerTime - 0.91)
          .to(footer, { opacity: 1, duration: 0.42 }, footerTime - 0.79)
          .to(
            footerElements,
            { opacity: 1, y: 0, duration: 0.33, stagger: 0.08 },
            footerTime - 0.65,
          )
          .to({}, { duration: 0.12 }, footerTime);

        let current = -1;
        const setCurrent = () => {
          const next = Math.min(footerTime, Math.round(timeline.time()));
          if (current === next) return;
          panels[current]?.removeAttribute('data-current');
          panels[next].setAttribute('data-current', '');
          projects.toggleAttribute('data-current', next >= 1 && next <= slides.length);
          current = next;
        };

        const trigger = ScrollTrigger.create({
          trigger: story,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          animation: timeline,
          onUpdate: setCurrent,
        });
        trigger.refresh();
        setCurrent();

        const showPanel = (index: number) => {
          const offset = (trigger.end - trigger.start) * (index / timeline.duration());
          window.scrollTo({ top: index === 0 ? 0 : trigger.start + offset, behavior: 'instant' });
          trigger.update();
        };
        const anchors: Record<string, number> = {
          presentation: 0,
          selection: 1,
          'contact-accueil': contactTime,
          coordonnees: footerTime,
        };
        const onFocus = ({ target }: FocusEvent) => {
          if (!(target instanceof HTMLElement)) return;
          const panel = target.closest<HTMLElement>('.project-slide, .home-panel');
          if (!panel) return;
          const index =
            panel === projects && current >= 1 && current <= slides.length
              ? current
              : panel === projects
                ? 1
                : panels.indexOf(panel);
          if (index !== -1 && Math.abs(timeline.time() - index) > 0.08) showPanel(index);
        };

        story.addEventListener('focusin', onFocus);
        const scrollEvents = this.router.events.subscribe((event) => {
          if (
            event instanceof Scroll &&
            event.anchor &&
            !event.position &&
            Object.hasOwn(anchors, event.anchor)
          ) {
            showPanel(anchors[event.anchor]);
          }
        });
        const fragment = this.route.snapshot.fragment;
        if (fragment && Object.hasOwn(anchors, fragment)) showPanel(anchors[fragment]);
        return () => {
          scrollEvents.unsubscribe();
          story.removeEventListener('focusin', onFocus);
          for (const panel of [projects, ...panels]) panel.removeAttribute('data-current');
          story.removeAttribute('data-staged');
        };
      });
      return () => media.revert();
    });
  }
}
