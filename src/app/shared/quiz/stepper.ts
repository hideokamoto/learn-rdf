import { Component, computed, input } from '@angular/core';

type StepState = 'done' | 'now' | 'ahead';

/** 何問目にいるかを、番号と名前で並べて見せる。数の表示などは中に書く */
@Component({
  selector: 'app-stepper',
  styleUrl: './stepper.css',
  template: `
    <div class="summary"><ng-content /></div>
    <ol aria-label="進み具合">
      @for (step of view(); track step.name) {
        <li [class]="step.state" [attr.aria-current]="step.state === 'now' ? 'step' : null">
          <span class="dot">{{ step.state === 'done' ? '✓' : $index + 1 }}</span>
          <span class="name">{{ step.name }}</span>
        </li>
      }
    </ol>
  `,
})
export class Stepper {
  readonly names = input.required<readonly string[]>();
  /** 終えた数。その次が、いまの問題になる */
  readonly done = input.required<number>();
  readonly view = computed(() =>
    this.names().map((name, index) => ({ name, state: stateAt(index, this.done()) })),
  );
}

function stateAt(index: number, done: number): StepState {
  return index < done ? 'done' : nowOrAhead(index, done);
}

function nowOrAhead(index: number, done: number): StepState {
  return index === done ? 'now' : 'ahead';
}
