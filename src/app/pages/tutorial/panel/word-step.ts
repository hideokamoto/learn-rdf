import { Component, computed, input, output } from '@angular/core';
import { WordButton } from '../../../shared/quiz/word-button';
import { Attempt, shakesAt } from '../tutorial-session';
import { WordTask } from '../tutorial-steps';

const marker = (now: boolean): string => (now ? 'current' : '');

/** ステップ1。言葉のカードを順に押して、枠を埋めていく */
@Component({
  selector: 'app-word-step',
  imports: [WordButton],
  styleUrl: './word-step.css',
  template: `
    <div class="slots">
      @for (cap of task().caps; track cap) {
        <div class="slot" [class]="slotClass($index)">
          <span class="cap">{{ cap }}</span>
          <span class="val">{{ wordAt($index) }}</span>
        </div>
      }
    </div>
    <div class="tiles">
      @for (tile of task().tiles; track tile.word) {
        <app-word-button
          [tone]="tile.tone"
          [disabled]="lockedAt($index)"
          [shakes]="shakes($index)"
          (choose)="place.emit($index)"
        >
          {{ tile.word }}
        </app-word-button>
      }
    </div>
  `,
})
export class WordStep {
  readonly task = input.required<WordTask>();
  readonly attempt = input.required<Attempt>();
  readonly place = output<number>();

  readonly solved = computed(() => this.attempt().done === this.task().want.length);

  wordAt(index: number): string {
    const { done } = this.attempt();
    return index < done ? this.task().want[index].word : '';
  }

  slotClass(index: number): string {
    const { done } = this.attempt();
    return index < done ? 'filled ' + this.task().want[index].tone : marker(index === done);
  }

  lockedAt(index: number): boolean {
    const word = this.task().tiles[index].word;
    return this.solved() || this.placed().includes(word);
  }

  shakes(index: number): number {
    return shakesAt(this.attempt(), index);
  }

  placed(): readonly string[] {
    const { done } = this.attempt();
    return this.task()
      .want.slice(0, done)
      .map((tile) => tile.word);
  }
}
