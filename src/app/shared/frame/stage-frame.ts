import { Component, computed, effect, inject, input, untracked } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { Progress } from '../../core/progress/progress';
import { StageKey } from '../../core/progress/stage-key';
import { stageOf } from '../../core/stages';
import { ProgressView } from '../progress/progress-meter';
import { StageHeader } from './stage-header';

/**
 * 5つのステージに共通の枠。上のナビ、見出し、終わったあとの行き先を受け持つ。
 * 「始めた」「クリアした」の記録もここで付けるので、各ステージは finished を渡すだけでよい。
 * `[stageAction]` は上のナビの中、`[story]` は左の列（狭い画面では上）に出る
 */
@Component({
  selector: 'app-stage-frame',
  imports: [IonContent, StageHeader],
  styleUrl: './stage-frame.css',
  template: `
    <app-stage-header [current]="stage()" [meter]="meter()">
      <ng-content select="[stageAction]" />
    </app-stage-header>
    <ion-content>
      <div class="page" data-anchor="top">
        <div class="story" data-anchor="story">
          <header>
            <p class="name">{{ info().name }}</p>
            <h1>{{ info().title }}</h1>
          </header>
          <ng-content select="[story]" />
        </div>
        <div class="main">
          <ng-content />
        </div>
      </div>
    </ion-content>
  `,
})
export class StageFrame {
  readonly stage = input.required<StageKey>();
  readonly finished = input(false);
  readonly meter = input<ProgressView | null>(null);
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
