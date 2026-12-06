import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { PROFILE, SOCIAL_PROFILES } from '../data/portfolio';
import { useScrollMotion } from '../motion/scroll-motion';

@Component({
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class ContactPage {
  protected readonly profile = PROFILE;
  protected readonly social = SOCIAL_PROFILES;
  protected readonly copyStatus = signal('');
  private readonly document = inject(DOCUMENT);

  constructor() {
    useScrollMotion(({ host, gsap }) => {
      gsap.from(host.querySelectorAll('.contact-title, .contact-intro, .contact-content'), {
        y: 24,
        duration: 0.82,
        ease: 'power3.out',
        stagger: 0.1,
      });
    });
  }

  protected async copyEmail(): Promise<void> {
    this.copyStatus.set('');
    try {
      const clipboard = this.document.defaultView?.navigator.clipboard;
      if (!clipboard) throw new Error('Clipboard is unavailable');
      await clipboard.writeText(PROFILE.email);
      this.copyStatus.set('Adresse copiée.');
    } catch {
      this.copyStatus.set('Copie indisponible. Tu peux sélectionner l’adresse e-mail.');
    }
  }
}
