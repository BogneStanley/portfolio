import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Title, Meta } from '@angular/platform-browser';
import { BrandMark } from './components/brand-mark/brand-mark';
import { PortfolioChat } from './components/portfolio-chat/portfolio-chat';
import { PROFILE, PAGE_METADATA, PageMetadata } from './data/portfolio';
import { MotionPreference } from './motion/motion-preference';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BrandMark, PortfolioChat],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly profile = PROFILE;
  protected readonly motion = inject(MotionPreference);
  protected readonly assistantRequested = signal(false);
  protected readonly assistantOpen = signal(false);
  protected readonly pages = [
    { label: 'Accueil', path: '/' },
    { label: 'Projets', path: '/projets' },
    { label: 'Profil', path: '/profil' },
    { label: 'Contact', path: '/contact' },
  ];

  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly title = inject(Title);
  private readonly metadata = inject(Meta);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('assistantDialog');
  private readonly openButton =
    viewChild.required<ElementRef<HTMLButtonElement>>('assistantButton');
  private readonly origin = new URL(
    this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.getAttribute('href') ??
      'https://stanley-bogne.me/',
  ).origin;
  private focusAfterClose = true;

  constructor() {
    effect(() => {
      if (this.motion.reduced()) {
        this.document.documentElement.setAttribute('data-motion', 'reduced');
      } else {
        this.document.documentElement.removeAttribute('data-motion');
      }
    });

    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(() => this.updatePage());
  }

  protected openAssistant(): void {
    this.assistantRequested.set(true);
    this.focusAfterClose = true;
    this.dialog().nativeElement.showModal();
    this.assistantOpen.set(true);
  }

  protected closeAssistant(focus = true): void {
    this.focusAfterClose = focus;
    this.dialog().nativeElement.close();
    this.assistantOpen.set(false);
  }

  protected onDialogClosed(): void {
    this.assistantOpen.set(false);
    if (this.focusAfterClose) this.openButton().nativeElement.focus({ preventScroll: true });
  }

  private updatePage(): void {
    const route = this.router.routerState.snapshot.root.firstChild;
    const metadata =
      (route?.data['metadata'] as PageMetadata | undefined) ?? PAGE_METADATA.notFound;
    const url = new URL(metadata.path, this.origin).href;
    this.title.setTitle(metadata.title);
    this.metadata.updateTag({ name: 'description', content: metadata.description });
    this.metadata.updateTag({
      name: 'robots',
      content: metadata.path === '/404' ? 'noindex, follow' : 'index, follow',
    });
    this.metadata.updateTag({ property: 'og:title', content: metadata.title });
    this.metadata.updateTag({ property: 'og:description', content: metadata.description });
    this.metadata.updateTag({ property: 'og:url', content: url });
    this.metadata.updateTag({ name: 'twitter:title', content: metadata.title });
    this.metadata.updateTag({ name: 'twitter:description', content: metadata.description });
    this.document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);

    if (metadata.path !== '/') this.document.querySelector('#profile-schema')?.remove();

    // Same-document fragments keep the browser's scroll action and move the reading focus.
    if (!this.router.navigated || this.router.lastSuccessfulNavigation()?.id === 1) return;
    if (this.assistantOpen()) this.closeAssistant(false);
    afterNextRender(
      () => {
        const fragment = this.router.parseUrl(this.router.url).fragment;
        const target =
          (fragment && this.document.getElementById(fragment)) ||
          this.document.querySelector<HTMLElement>('main h1');
        target?.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }
}
