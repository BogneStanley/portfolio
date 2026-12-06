import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { getProject, PROJECT_CASES, PROJECT_CATEGORIES, projectGallery } from '../data/portfolio';
import { revealSections, useScrollMotion } from '../motion/scroll-motion';
import { NotFoundPage } from './not-found';

@Component({
  imports: [NgOptimizedImage, RouterLink, NotFoundPage],
  templateUrl: './project-detail.html',
  styleUrl: './project-detail.scss',
})
export class ProjectDetailPage {
  protected readonly project = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((params) => getProject(params.get('slug')))),
    { requireSync: true },
  );
  protected readonly details = computed(() => PROJECT_CASES[this.project()?.id ?? '']);
  protected readonly categories = PROJECT_CATEGORIES;
  protected readonly gallery = computed(() => {
    const project = this.project();
    return project ? projectGallery(project) : [];
  });

  constructor() {
    useScrollMotion(revealSections);
  }
}
