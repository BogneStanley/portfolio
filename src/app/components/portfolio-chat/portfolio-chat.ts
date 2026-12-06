import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { form, FormField, maxLength } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { ChatStore, MAX_QUESTION_LENGTH } from '../../chat/chat-store';
import { ChatSource } from '../../chat/portfolio-answers';
import { getProject } from '../../data/portfolio';

@Component({
  selector: 'app-portfolio-chat',
  imports: [FormField, RouterLink],
  templateUrl: './portfolio-chat.html',
  styleUrl: './portfolio-chat.scss',
})
export class PortfolioChat {
  readonly sourceFollowed = output<void>();
  protected readonly chat = inject(ChatStore);
  protected readonly draft = signal({ question: '' });
  protected readonly questionForm = form(this.draft, (path) =>
    maxLength(path.question, MAX_QUESTION_LENGTH),
  );
  protected readonly suggestions = [
    'Qui est Stanley ?',
    'Quels sont ses projets ?',
    'Quelles sont ses compétences ?',
    'Quel est son parcours ?',
  ];
  protected readonly sources: Record<
    ChatSource,
    { label: string; path: string; fragment?: string }
  > = {
    about: { label: 'Profil', path: '/profil' },
    projects: { label: 'Projets', path: '/projets' },
    skills: { label: 'Compétences', path: '/profil', fragment: 'competences' },
    experiences: { label: 'Parcours', path: '/profil', fragment: 'parcours' },
    contact: { label: 'Contact', path: '/contact' },
  };
  protected readonly getProject = getProject;
  private readonly conversation = viewChild<ElementRef<HTMLElement>>('conversation');
  private readonly input = viewChild<ElementRef<HTMLInputElement>>('questionInput');

  constructor() {
    afterRenderEffect(() => {
      const hasMessages = this.chat.messages().length > 0;
      untracked(() => {
        const log = this.conversation()?.nativeElement;
        if (log) log.scrollTop = hasMessages ? log.scrollHeight : 0;
      });
    });
  }

  protected send(event: Event): void {
    event.preventDefault();
    this.ask(this.draft().question);
  }

  protected ask(question: string): void {
    if (this.chat.ask(question)) {
      this.draft.set({ question: '' });
      this.input()?.nativeElement.focus({ preventScroll: true });
    }
  }

  protected reset(): void {
    this.chat.reset();
    this.draft.set({ question: '' });
    this.input()?.nativeElement.focus({ preventScroll: true });
  }
}
