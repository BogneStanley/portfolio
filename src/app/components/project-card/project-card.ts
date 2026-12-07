import { Component, computed, input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PROJECT_CATEGORY_LABELS, Project, WINDOW_PATHS } from '../../data/portfolio';
import { AppIcon } from '../app-icon/app-icon';
@Component({
  selector: 'app-project-card',
  imports: [NgOptimizedImage, AppIcon, RouterLink],
  templateUrl: './project-card.html',
  styleUrl: './project-card.scss',
})
export class ProjectCard {
  readonly project = input.required<Project>();
  protected readonly categoryLabels = computed(() => {
    const { category, additionalCategories = [] } = this.project();
    return [category, ...additionalCategories]
      .map((value) => PROJECT_CATEGORY_LABELS[value])
      .join(' · ');
  });
  protected readonly projectsPath = '/' + WINDOW_PATHS.projects;
}
