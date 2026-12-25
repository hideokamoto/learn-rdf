import { Component, computed, effect, inject, input, untracked } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { Progress } from '../../core/progress/progress';
import { StageKey } from '../../core/progress/stage-key';
import { stageOf } from '../../core/stages';
import { NextBanner } from './next-banner';
import { StageHeader } from './stage-header';

/**
 * 5つのステージに共通の枠。上のナビ、見出し、終わったあとの行き先を受け持つ。
 * 「始めた」「クリアした」の記録もここで付けるので、各ステージは finished を渡すだけでよい。
 * `[stageToolbar]` を付けた要素はナビのすぐ下に固定される
 */
@Component({
  selector: 'app-stage-frame',
  imports: [IonContent, StageHeader, NextBanner],
  styleUrl: './stage-frame.css',
  template: `
    <app-stage-header [current]="stage()">
      <ng-content select="[stageToolbar]" />
    </app-stage-header>
    <ion-content>
      <div class="page" [class.wide]="wide()">
        <header data-anchor="top">
          <p class="name">{{ info().name }}</p>
          <h1>{{ info().title }}</h1>
        </header>
        <ng-content />
        @if (finished()) {
          <app-next-banner [stage]="stage()" />
        }
      </div>
    </ion-content>
  `,
})
export class StageFrame {
  readonly stage = input.required<StageKey>();
  readonly finished = input(false);
  readonly wide = input(false);
  readonly progress = inject(Progress);
  readonly info = computed(() => stageOf(this.stage()));

  constructor() {
    effect(() => this.recordStart(this.stage()));
    effect(() => this.recordFinish(this.stage(), this.finished()));
  }

  recordStart(stage: StageKey): void {
    untracked(() => this.progress.start(stage));
  }

  recordFinish(stage: StageKey, finished: boolean): void {
    if (finished) {
      untracked(() => this.progress.finish(stage));
    }
  }
}
