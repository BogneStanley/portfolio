import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './app';
import { routes } from './app.routes';

describe('Portfolio navigation', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] });
  });

  it('loads a project and its metadata when navigating directly to the project route', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/projets/freemopay');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('main h1').textContent).toBe('FreemoPay');
    expect(document.title).toBe('FreemoPay — Bogne Stanley');
  });

  it('uses the not-found screen for an unknown project', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/projets/inconnu');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('main h1').textContent).toContain(
      'Page introuvable',
    );
  });
});
