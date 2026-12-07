import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it } from 'vitest';
import { PhoneHome } from './phone-home';
import { APPLICATIONS, WINDOW_PATHS } from '../../data/portfolio';

describe('Phone home screen', () => {
  afterEach(() => TestBed.resetTestingModule());
  it('links to each application and exposes the theme and immersive controls', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PhoneHome);
    fixture.componentRef.setInput('time', '09:41');
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('time')?.textContent).toBe('09:41');
    const links = root.querySelectorAll<HTMLAnchorElement>('.phone-app');
    expect([...links].map((link) => link.getAttribute('href'))).toEqual(
      APPLICATIONS.map(({ id }) => `/${WINDOW_PATHS[id]}`),
    );
    let toggled = false;
    fixture.componentInstance.themeToggled.subscribe(() => (toggled = true));
    root.querySelector<HTMLButtonElement>('[aria-label="Activer le thème clair"]')!.click();
    expect(toggled).toBe(true);
    fixture.componentRef.setInput('immersive', true);
    fixture.detectChanges();
    expect(root.querySelector('[aria-label="Quitter le mode immersif"]')).not.toBeNull();
  });
});
