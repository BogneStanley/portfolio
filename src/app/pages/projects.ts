import { Component, computed, inject, Service, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectMedia } from '../components/project-media';
import { FEATURED_PROJECTS, PROJECT_CATEGORIES, PROJECTS, ProjectFilter } from '../data/portfolio';
import { useScrollMotion } from '../motion/scroll-motion';

@Service()
class ProjectIndexState {
  readonly category = signal<ProjectFilter>('all');
}

@Component({
  imports: [RouterLink, ProjectMedia],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class ProjectsPage {
  protected readonly featured = FEATURED_PROJECTS;
  protected readonly categories = PROJECT_CATEGORIES;
  protected readonly filters = Object.entries(PROJECT_CATEGORIES);
  protected readonly activeFilter = inject(ProjectIndexState).category;
  protected readonly filtered = computed(() => {
    const category = this.activeFilter();
    return category === 'all'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === category);
  });

  constructor() {
    useScrollMotion(({ host, gsap }) => {
      const scope = gsap.matchMedia();
      scope.add('(min-width: 50rem) and (pointer: fine)', () => {
        for (const chapter of host.querySelectorAll<HTMLElement>('.chapter')) {
          const media = chapter.querySelector<HTMLElement>('.chapter-media');
          const copy = chapter.querySelector<HTMLElement>('.chapter-copy');
          if (!media || !copy) continue;
          const timeline = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: chapter, start: 'top 93%', end: 'bottom 10%', scrub: 0.48 },
          });
          timeline
            .fromTo(
              media,
              { clipPath: 'inset(8% 6% 13%)', scale: 0.94 },
              { clipPath: 'inset(0%)', scale: 1, duration: 0.35 },
            )
            .fromTo(copy, { y: 48 }, { y: 0, duration: 0.37 }, 0.19)
            .to(media, { clipPath: 'inset(7% 2% 4%)', scale: 0.967, duration: 0.24 }, 0.76);
        }

        let active = true;
        let stopWarp: (() => void) | undefined;
        const firstMedia = host.querySelector('.chapter-media');
        if (firstMedia && window.WebGL2RenderingContext) {
          const near = new IntersectionObserver(
            (entries) => {
              if (!entries.some((entry) => entry.isIntersecting)) return;
              near.disconnect();
              void import('../motion/project-warp')
                .then(({ warpProjectImages }) => {
                  if (active) stopWarp = warpProjectImages(host);
                })
                .catch(() => {
                  // The original images stay in the page.
                });
            },
            { rootMargin: '18% 0px' },
          );
          near.observe(firstMedia);
          return () => {
            active = false;
            near.disconnect();
            stopWarp?.();
          };
        }
        return undefined;
      });
      scope.add('(max-width: 49.99rem), (pointer: coarse)', () => {
        for (const copy of host.querySelectorAll<HTMLElement>('.chapter-copy')) {
          gsap.from(copy, {
            y: 18,
            duration: 0.55,
            ease: 'power2.out',
            scrollTrigger: { trigger: copy, start: 'top 92%', once: true },
          });
        }
      });
      return () => scope.revert();
    });
  }

  protected filter(category: string): void {
    const option = this.filters.find(([value]) => value === category);
    this.activeFilter.set(option ? (option[0] as ProjectFilter) : 'all');
  }
}
