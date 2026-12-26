import { Component, computed, input } from '@angular/core';

export interface ProgressView {
  /** いまの位置。「項目 1 / 7」など */
  readonly label: string;
  readonly detail: string;
  /** 終えた数。その次が、いまの区切りになる */
  readonly done: number;
  readonly total: number;
}

/** どのステージでも同じ形の、区切りつきの進み具合 */
@Component({
  selector: 'app-progress-meter',
  styleUrl: './progress-meter.css',
  template: `
    <p>
      <b>{{ view().label }}</b> {{ view().detail }}
    </p>
    <div
      class="segments"
      role="progressbar"
      aria-label="進み具合"
      aria-valuemin="0"
      [attr.aria-valuemax]="view().total"
      [attr.aria-valuenow]="view().done"
    >
      @for (state of segments(); track $index) {
        <i [class]="state"></i>
      }
    </div>
  `,
})
export class ProgressMeter {
  readonly view = input.required<ProgressView>();
  readonly segments = computed(() => {
    const { done, total } = this.view();
    return Array.from({ length: total }, (_, index) => stateOf(index, done));
  });
}

function stateOf(index: number, done: number): string {
  return index < done ? 'done' : currentOrAhead(index, done);
}

function currentOrAhead(index: number, done: number): string {
  return index === done ? 'now' : 'ahead';
}
