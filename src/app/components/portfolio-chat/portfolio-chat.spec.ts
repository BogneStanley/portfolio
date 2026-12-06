import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { PortfolioChat } from './portfolio-chat';
import { ChatStore, MAX_QUESTION_LENGTH } from '../../chat/chat-store';

describe('Portfolio chat', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [PortfolioChat],
      providers: [provideRouter([])],
    }),
  );

  it('renders a direct link to the named project and retains the conversation', async () => {
    const store = TestBed.inject(ChatStore);
    store.ask('Parle-moi de FreemoPay');
    const fixture = TestBed.createComponent(PortfolioChat);
    fixture.detectChanges();
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('.message')).toHaveLength(2);
    expect(root.querySelector('a[href="/projets/freemopay"]')?.textContent).toContain('FreemoPay');

    fixture.destroy();
    const reopened = TestBed.createComponent(PortfolioChat);
    reopened.detectChanges();
    const content = reopened.nativeElement as HTMLElement;
    expect(content.querySelectorAll('.message')).toHaveLength(2);
    content.querySelector<HTMLButtonElement>('.reset')?.click();
    reopened.detectChanges();
    expect(content.querySelectorAll('.message')).toHaveLength(0);
  });

  it('rejects empty and oversized questions and trims accepted questions', () => {
    const store = TestBed.inject(ChatStore);
    expect(store.ask('   ')).toBe(false);
    expect(store.ask('x'.repeat(MAX_QUESTION_LENGTH + 1))).toBe(false);
    expect(store.ask('  Qui est Stanley ?  ')).toBe(true);
    expect(store.messages()[0].text).toBe('Qui est Stanley ?');
    expect(store.messages()).toHaveLength(2);
  });
});
