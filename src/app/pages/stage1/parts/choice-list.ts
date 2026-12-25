import { Component, computed, input, output } from '@angular/core';
import { Mark, Option } from '../../../shared/quiz/option';
import { ChoiceBoard } from '../stage1-data';

/** 分かっている文を見せて、導ける文を1つ選ばせる問題 */
@Component({
  selector: 'app-choice-list',
  imports: [Option],
  styleUrl: './choice-list.css',
  template: `
    <div class="premise">
      @for (text of board().premise; track text; let first = $first) {
        @if (!first) {
          <span class="plus" aria-hidden="true">＋</span>
        }
        <p class="pcard">{{ text }}</p>
      }
    </div>
    <p class="rule">{{ board().rule }}</p>
    <div class="choices" role="group" [attr.aria-label]="board().group">
      @for (option of board().options; track option.word) {
        <app-option
          [mark]="mark(option.word)"
          [disabled]="locked()"
          (choose)="choose.emit(option.word)"
        >
          {{ option.text }}
        </app-option>
      }
    </div>
  `,
})
export class ChoiceList {
  readonly board = input.required<ChoiceBoard>();
  readonly picks = input.required<readonly string[]>();
  readonly locked = input(false);
  readonly choose = output<string>();

  /** 押せなくなるのは正解したときだけなので、そのとき選ばれているのは正解 */
  readonly picked = computed<Mark>(() => (this.locked() ? 'right' : 'chosen'));

  mark(word: string): Mark {
    return this.picks().includes(word) ? this.picked() : 'idle';
  }
}
