import { NgOptimizedImage } from '@angular/common';
import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project, WINDOW_PATHS } from '../../data/portfolio';
import { AppIcon } from '../app-icon/app-icon';

@Component({
  selector: 'app-project-detail',
  imports: [NgOptimizedImage, RouterLink, AppIcon],
  templateUrl: './project-detail.html',
  styleUrl: './project-detail.scss',
})
export class ProjectDetail {
  readonly project = input.required<Project | null>();
  protected readonly projectsPath = '/' + WINDOW_PATHS.projects;
  protected readonly visuals = computed(() => {
    const project = this.project();
    if (!project) return [];
    const gallery = project.gallery ?? [];
    if (project.screenshot) {
      return [{ ...project.screenshot, label: 'Capture du projet' }, ...gallery];
    }
    if (gallery.length) return gallery;
    return [
      {
        src: project.image,
        alt: `Illustration du projet ${project.title}`,
        label: 'Illustration du projet',
      },
    ];
  });
  protected readonly selectedVisual = linkedSignal(() => this.visuals()[0] ?? null);
  private readonly heading = viewChild<ElementRef<HTMLHeadingElement>>('heading');

  constructor() {
    afterRenderEffect(() => {
      this.project();
      this.heading()?.nativeElement.focus({ preventScroll: true });
    });
  }
}
