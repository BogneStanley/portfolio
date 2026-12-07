import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, Scroll } from '@angular/router';
import { SceneText } from '../components/scene-text';
import {
  FEATURED_PROJECTS,
  PROFILE,
  PROJECT_CATEGORIES,
  projectCover,
  SOCIAL_PROFILES,
} from '../data/portfolio';
import { MotionPreference } from '../motion/motion-preference';
import { useScrollMotion } from '../motion/scroll-motion';

const FIRST_PROJECT = 1.52;
const PROJECT_LENGTH = 1.12;
const PROJECT_REST = 0.78;
const PROJECTS_READY = 1.45;
const CONTACT_READY = 7.22;
const FOOTER_READY = 8.7;

@Component({
  selector: 'app-home',
  imports: [RouterLink, NgOptimizedImage, SceneText],
  templateUrl: './home.html',
  styleUrls: ['./home.scss', './home-projects.scss'],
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
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  constructor() {
    useScrollMotion(({ host, gsap, ScrollTrigger }) => {
      const story = host.querySelector<HTMLElement>('.home-story')!;
      const stage = story.querySelector<HTMLElement>('.home-stage')!;
      const hero = stage.querySelector<HTMLElement>('.hero')!;
      const projects = stage.querySelector<HTMLElement>('.selection')!;
      const contact = stage.querySelector<HTMLElement>('.home-contact')!;
      const footer = stage.querySelector<HTMLElement>('.home-footer')!;
      const slides = Array.from(projects.querySelectorAll<HTMLElement>('.project-slide'));
      const media = gsap.matchMedia();

      media.add('(min-width: 19rem) and (min-height: 34rem)', () => {
        story.setAttribute('data-staged', '');
        const heading = projects.querySelector('.selection-heading')!;
        const contactContent = contact.querySelector('.contact-content')!;
        const footerContent = footer.querySelector('.footer-content')!;
        const projectIndexLink = heading.querySelector('a')!;
        const projectCue = projects.querySelector('.scene-cue')!;
        const contactActions = contact.querySelectorAll('.action, .scene-cue, [data-square]');
        const footerMotion = footerContent.querySelector('.motion-option')!;
        const footerArrows = footerContent.querySelectorAll('address a > span');
        const wipes = Array.from(stage.querySelectorAll<HTMLElement>('.scene-wipe'));

        gsap.set([projects, contact, footer, ...wipes], { opacity: 0 });
        gsap.set([projects, contact, footer], { zIndex: (index) => index + 1 });
        gsap.set(stage.querySelectorAll('.scene-letter'), { opacity: 0, yPercent: 38 });
        gsap.set([projectIndexLink, projectCue, ...contactActions, ...footerArrows, footerMotion], {
          opacity: 0,
        });
        gsap.set(heading.querySelector('[data-square]'), { opacity: 0 });

        const timeline = gsap.timeline({ paused: true, defaults: { ease: 'none' } });

        function revealLetters(element: Element, time: number, stagger = 0.22): void {
          timeline.to(
            element.querySelectorAll('.scene-letter'),
            {
              opacity: 1,
              yPercent: 0,
              duration: 0.13,
              stagger: { amount: stagger },
              ease: 'power2.out',
            },
            time,
          );
        }

        function expandSquare(
          index: number,
          from: HTMLElement,
          to: HTMLElement,
          start: number,
          end: number,
        ): void {
          const wipe = wipes[index];
          const square = from.querySelector<HTMLElement>('[data-square]')!;
          const bounds = (covered: boolean) => {
            const marker = square.getBoundingClientRect();
            const viewport = stage.getBoundingClientRect();
            const x = marker.left - viewport.left + marker.width / 2;
            const y = marker.top - viewport.top + marker.height / 2;
            const edges = [y, viewport.width - x, viewport.height - y, x];
            const radius = covered ? Math.max(...edges) + 1 : marker.width / 2;
            return 'inset(' + edges.map((edge) => edge - radius + 'px').join(' ') + ')';
          };

          timeline
            .set(wipe, { opacity: 1 }, start)
            .fromTo(
              wipe,
              { clipPath: () => bounds(false) },
              {
                clipPath: () => bounds(true),
                duration: end - start,
                immediateRender: false,
              },
              start,
            )
            .set(to, { opacity: 1 }, end)
            .set(from, { opacity: 0 }, end)
            .set(wipe, { opacity: 0 }, end);
        }

        expandSquare(0, hero, projects, 0.12, 0.98);
        timeline.to(
          hero.querySelectorAll('.hero-content, .scene-cue'),
          { opacity: 0, duration: 0.5 },
          0.24,
        );
        revealLetters(heading, 1.04);
        timeline.to(
          [projectIndexLink, heading.querySelector('[data-square]')],
          { opacity: 1, duration: 0.15 },
          1.3,
        );

        for (const [index, slide] of slides.entries()) {
          const image = slide.querySelector<HTMLElement>('.project-image')!;
          const caption = slide.querySelector<HTMLElement>('.project-caption')!;
          const link = caption.querySelector('a')!;
          const start = FIRST_PROJECT + index * PROJECT_LENGTH;
          gsap.set([image, caption, link], { opacity: 0 });

          timeline
            .fromTo(
              image,
              {
                x: () => (slide.clientWidth - image.offsetWidth) / 2,
                y: 22,
              },
              { y: 0, opacity: 1, duration: 0.28, ease: 'power2.out', immediateRender: false },
              start,
            )
            .to(image, { x: 0, duration: 0.34, ease: 'power2.inOut' }, start + 0.32)
            .fromTo(
              caption,
              { x: 18 },
              {
                x: 0,
                opacity: 1,
                duration: 0.16,
                immediateRender: false,
              },
              start + 0.45,
            )
            .to(link, { opacity: 1, duration: 0.12 }, start + 0.63)
            .to(
              image,
              {
                x: () =>
                  -image.offsetWidth -
                  (slide.getBoundingClientRect().left - stage.getBoundingClientRect().left) -
                  24,
                duration: 0.15,
                ease: 'power2.in',
              },
              start + 0.85,
            )
            .to(caption, { opacity: 0, x: 24, duration: 0.1 }, start + 1.01);
          revealLetters(caption, start + 0.46, 0.17);
        }

        timeline.to(projectCue, { opacity: 1, duration: 0.14 }, 5.47);
        expandSquare(1, projects, contact, 6.02, 6.65);
        timeline.to(
          [projectIndexLink, projectCue, heading.querySelector('app-scene-text')],
          { opacity: 0, duration: 0.34 },
          6.13,
        );
        revealLetters(contactContent, 6.71);
        timeline.to(contactActions, { opacity: 1, duration: 0.09, stagger: 0.025 }, 7.07);
        expandSquare(2, contact, footer, 7.33, 8.0);
        timeline.to(
          [contactContent.querySelector('h2'), ...contactActions],
          { opacity: 0, duration: 0.3 },
          7.49,
        );
        revealLetters(footerContent.querySelector('h2')!, 8.06);
        for (const detail of footerContent.querySelectorAll('p, address a')) {
          revealLetters(detail, 8.42, 0.13);
        }
        timeline
          .to(footerArrows, { opacity: 1, duration: 0.15 }, 8.42)
          .to(footerMotion, { opacity: 1, duration: 0.16 }, 8.42)
          .to({}, { duration: 0.12 }, 8.68);

        const focusStops = new Map<HTMLElement, number>([
          [hero, 0],
          [projects, PROJECTS_READY],
          ...slides.map((slide, index): [HTMLElement, number] => [
            slide,
            FIRST_PROJECT + index * PROJECT_LENGTH + PROJECT_REST,
          ]),
          [contact, CONTACT_READY],
          [footer, FOOTER_READY],
        ]);
        const anchors: Record<string, number> = {
          presentation: 0,
          selection: PROJECTS_READY,
          'contact-accueil': CONTACT_READY,
          coordonnees: FOOTER_READY,
        };
        let currentPanel: HTMLElement | undefined;
        let currentSlide: HTMLElement | undefined;
        const setCurrent = () => {
          const time = timeline.time();
          const panel =
            time >= 8 ? footer : time >= 6.65 ? contact : time >= 0.98 ? projects : hero;
          const slide =
            panel === projects
              ? slides[Math.floor((time - FIRST_PROJECT) / PROJECT_LENGTH)]
              : undefined;
          if (currentPanel !== panel) {
            currentPanel?.removeAttribute('data-current');
            panel.setAttribute('data-current', '');
            currentPanel = panel;
          }
          if (currentSlide !== slide) {
            currentSlide?.removeAttribute('data-current');
            slide?.setAttribute('data-current', '');
            currentSlide = slide;
          }
        };
        const trigger = ScrollTrigger.create({
          trigger: story,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          animation: timeline,
          invalidateOnRefresh: true,
          onUpdate: setCurrent,
        });
        trigger.refresh();
        setCurrent();

        const showTime = (time: number) => {
          const offset = ((trigger.end - trigger.start) * time) / timeline.duration();
          window.scrollTo({ top: time === 0 ? 0 : trigger.start + offset, behavior: 'instant' });
          trigger.update();
        };
        const onFocus = ({ target }: FocusEvent) => {
          if (!(target instanceof HTMLElement)) return;
          const panel = target.closest<HTMLElement>('.project-slide, .home-panel');
          if (!panel) return;
          const time =
            target === projectCue
              ? focusStops.get(slides[slides.length - 1])
              : focusStops.get(panel);
          const timeNow = timeline.time();
          const keyboard = target.matches(':focus-visible');
          if (keyboard && time !== undefined && Math.abs(timeNow - time) > 0.06) showTime(time);
        };
        story.addEventListener('focusin', onFocus);
        const scrollEvents = this.router.events.subscribe((event) => {
          if (
            event instanceof Scroll &&
            event.anchor &&
            !event.position &&
            Object.hasOwn(anchors, event.anchor)
          ) {
            showTime(anchors[event.anchor]);
          }
        });
        const fragment = this.route.snapshot.fragment;
        if (fragment && Object.hasOwn(anchors, fragment)) showTime(anchors[fragment]);
        return () => {
          scrollEvents.unsubscribe();
          story.removeEventListener('focusin', onFocus);
          currentPanel?.removeAttribute('data-current');
          currentSlide?.removeAttribute('data-current');
          for (const element of projects.querySelectorAll<HTMLElement>(
            '.project-image, .project-caption',
          )) {
            element.style.removeProperty('transform');
          }
          story.removeAttribute('data-staged');
        };
      });
      return () => media.revert();
    });
  }
}
