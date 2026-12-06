import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="frame">
      <h1 class="display" tabindex="-1">Page introuvable<span aria-hidden="true">.</span></h1>
      <a routerLink="/projets" class="action">Voir les projets <span aria-hidden="true">↗</span></a>
    </section>
  `,
  styles: `
    section {
      padding-block: clamp(4rem, 12vw, 11rem);
      min-block-size: 65vh;
    }
    h1 {
      font-size: clamp(3rem, 9vw, 8.5rem);
    }
    h1 span {
      color: var(--accent);
    }
    a {
      margin-block-start: 2rem;
    }
  `,
})
export class NotFoundPage {}
