import { NgOptimizedImage } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FEATURED_PROJECTS, PROFILE, PROJECT_CATEGORIES } from '../data/portfolio';
import { ProjectMedia } from '../components/project-media';
import { revealSections, useScrollMotion } from '../motion/scroll-motion';

@Component({
  imports: [RouterLink, NgOptimizedImage, ProjectMedia],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomePage {
  protected readonly profile = PROFILE;
  protected readonly selected = FEATURED_PROJECTS.slice(0, 2);
  protected readonly categories = PROJECT_CATEGORIES;
  protected readonly waiting = signal(false);

  private readonly visual = viewChild.required<ElementRef<HTMLDivElement>>('visual');
  private readonly still = viewChild.required<ElementRef<HTMLImageElement>>('still');
  private readonly destroy = inject(DestroyRef);
  private delay?: ReturnType<typeof setTimeout>;
  private deadline?: ReturnType<typeof setTimeout>;

  constructor() {
    afterNextRender(() => {
      if (this.still().nativeElement.complete) return;
      this.delay = setTimeout(() => {
        if (!this.still().nativeElement.complete) this.waiting.set(true);
      }, 125);
      this.deadline = setTimeout(() => this.imageSettled(), 1000);
    });
    this.destroy.onDestroy(() => this.imageSettled());

    useScrollMotion((scene) => {
      const { host, gsap, ScrollTrigger } = scene;
      revealSections(scene);
      gsap.from(host.querySelectorAll('.hero-role, .hero-title, .hero-copy'), {
        y: 19,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
      });
      const scope = gsap.matchMedia();
      scope.add('(min-width: 50rem) and (pointer: fine)', () => {
        let active = true;
        let clean: (() => void) | undefined;
        if (window.WebGL2RenderingContext) {
          const slot = this.visual().nativeElement;
          void import('../motion/hero-mesh')
            .then(({ createHeroMesh }) => {
              if (!active) return;
              const mesh = createHeroMesh(slot);
              if (!mesh) return;
              const trigger = ScrollTrigger.create({
                trigger: host.querySelector('.hero'),
                start: 'top top',
                end: 'bottom top',
                onUpdate: ({ progress }) => mesh.update(progress),
              });
              mesh.update(trigger.progress);
              clean = () => {
                trigger.kill();
                mesh.dispose();
              };
            })
            .catch(() => {
              // The original still is visible if the device cannot start WebGL.
            });
        }
        return () => {
          active = false;
          clean?.();
        };
      });
      return () => scope.revert();
    });
  }

  protected imageSettled(): void {
    clearTimeout(this.delay);
    clearTimeout(this.deadline);
    this.waiting.set(false);
  }
}
