import { Component, input, output } from '@angular/core';
import { Mark, Option } from '../../../shared/quiz/option';
import { Attempt } from '../tutorial-session';
import { Choice } from '../tutorial-steps';
import { RichText } from './rich-text';

/**
 * ステップ2〜6。押して確かめる選択肢。正解するまで何度でも押せる
 */
@Component({
  selector: 'app-choice-step',
  imports: [Option, RichText],
  styleUrl: './choice-step.css',
  template: `
    @for (option of options(); track $index) {
      <app-option [mark]="markAt($index)" [disabled]="solved()" (choose)="pick.emit($index)">
        <app-rich [parts]="option.label" />
      </app-option>
    }
  `,
})
export class ChoiceStep {
  readonly options = input.required<readonly Choice[]>();
  readonly attempt = input.required<Attempt>();
  readonly solved = input.required<boolean>();
  readonly pick = output<number>();

  markAt(index: number): Mark {
    return this.rightAt(index) ? 'right' : this.missedAt(index);
  }

  missedAt(index: number): Mark {
    const { missed } = this.attempt();
    return missed.includes(index) ? 'wrong' : 'idle';
  }

  rightAt(index: number): boolean {
    return this.solved() && this.options()[index].correct;
  }
}
