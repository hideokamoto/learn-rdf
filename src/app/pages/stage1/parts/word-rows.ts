import { Component, input, output } from '@angular/core';
import { Mark } from '../../../shared/quiz/option';
import { WordButton } from '../../../shared/quiz/word-button';
import { Row } from '../stage1-data';

/** 文の中の言葉を選ぶ問題。同じ言葉はどの行でも一緒に点く */
@Component({
  selector: 'app-word-rows',
  imports: [WordButton],
  styleUrl: './word-rows.css',
  template: `
    @for (row of rows(); track $index) {
      <div class="row">
        @for (cell of row.cells; track cell.text) {
          @if (cell.word; as word) {
            <app-word-button
              [toggle]="true"
              [tone]="cell.tone ?? 'plain'"
              [mark]="mark(word)"
              [disabled]="locked()"
              (choose)="choose.emit(word)"
            >
              {{ cell.text }}
            </app-word-button>
          } @else {
            <span [class]="'fixed ' + (cell.tone ?? 'plain')">{{ cell.text }}</span>
          }
          @if (cell.after; as after) {
            <span class="particle">{{ after }}</span>
          }
        }
      </div>
    }
  `,
})
export class WordRows {
  readonly rows = input.required<readonly Row[]>();
  readonly picks = input.required<readonly string[]>();
  readonly locked = input(false);
  readonly choose = output<string>();

  mark(word: string): Mark {
    return this.picks().includes(word) ? 'chosen' : 'idle';
  }
}
