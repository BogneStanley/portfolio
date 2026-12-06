import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Project, projectCover } from '../data/portfolio';

@Component({
  selector: 'app-project-media',
  imports: [NgOptimizedImage],
  template: `
    <div
      class="media-frame"
      [class.media-frame--mobile]="image().kind === 'mobile'"
      [class.media-frame--cover]="!project().screenshot"
    >
      <div class="media-raster" data-project-raster>
        <img
          [ngSrc]="image().src"
          [alt]="decorative() ? '' : image().alt"
          fill
          [sizes]="
            image().kind === 'mobile'
              ? '(max-width: 680px) 42vw, 25vw'
              : '(max-width: 680px) 95vw, 66vw'
          "
          [priority]="priority()"
        />
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .media-frame {
      display: grid;
      place-items: center;
      aspect-ratio: 1.57;
      background: var(--canvas);
      overflow: hidden;
    }
    .media-raster {
      position: relative;
      inline-size: 83%;
      aspect-ratio: 16/9;
      background: var(--paper);
      box-shadow: 0 0.6rem 1.8rem #0002;
      overflow: hidden;
    }
    img {
      object-fit: contain;
    }
    .media-frame--mobile .media-raster {
      inline-size: 30%;
      aspect-ratio: 9/16;
    }
    .media-frame--cover .media-raster {
      box-shadow: none;
      background: none;
    }
    .media-raster[data-warped] img {
      opacity: 0;
    }
    @media (max-width: 43rem) {
      .media-frame--mobile .media-raster {
        inline-size: 31%;
      }
    }
  `,
})
export class ProjectMedia {
  readonly project = input.required<Project>();
  readonly decorative = input(false);
  readonly priority = input(false);
  protected readonly image = computed(() => projectCover(this.project()));
}
