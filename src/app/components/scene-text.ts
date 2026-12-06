import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-scene-text',
  template: `
    <span class="reader">{{ text() }}</span>
    <span aria-hidden="true">
      @for (word of words(); track $index; let last = $last) {
        <span class="scene-word">
          @for (letter of word; track $index) {
            <span class="scene-letter">{{ letter }}</span>
          }
        </span>
        @if (!last) {
          {{ ' ' }}
        }
      }
    </span>
  `,
  styles: `
    .scene-word,
    .scene-letter {
      display: inline-block;
    }
    .scene-letter {
      white-space: pre;
    }
    .reader {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  `,
})
export class SceneText {
  readonly text = input.required<string>();
  protected readonly words = computed(() =>
    this.text()
      .split(' ')
      .map((word) => Array.from(word)),
  );
}
