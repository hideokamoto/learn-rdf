import { Component, computed, input } from '@angular/core';
import { IonProgressBar } from '@ionic/angular';
import { END_NAME, STEP_NAMES, TOTAL } from '../tutorial-steps';

/** いま何番目の、何をするステップかを出す */
@Component({
  selector: 'app-step-progress',
  imports: [IonProgressBar],
  styleUrl: './step-progress.css',
  template: `
    <p class="label">{{ name() }}</p>
    <ion-progress-bar [value]="value()" />
    <p class="count">{{ shown() }} / {{ total }}</p>
  `,
})
export class StepProgress {
  /** 終えたステップの数。そのまま、いまのステップの番号になる */
  readonly done = input.required<number>();
  readonly total = TOTAL;

  readonly name = computed(() => STEP_NAMES[this.done()] ?? END_NAME);
  readonly shown = computed(() => Math.min(this.done() + 1, TOTAL));
  readonly value = computed(() => this.shown() / TOTAL);
}
