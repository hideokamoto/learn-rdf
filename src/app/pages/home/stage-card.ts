import { Component, computed, inject, input } from '@angular/core';
import { IonButton, IonCard, NavController } from '@ionic/angular';
import { Progress } from '../../core/progress/progress';
import { StageInfo } from '../../core/stages';

/** ホームに並ぶ、ステージ1つ分の案内 */
@Component({
  selector: 'app-stage-card',
  imports: [IonCard, IonButton],
  styleUrl: './stage-card.css',
  template: `
    <ion-card>
      <div class="card-body">
        <span class="number" aria-hidden="true">{{ number() }}</span>
        <div class="body">
          <p class="name">{{ stage().name }}</p>
          <h2>{{ stage().title }}</h2>
          <p>{{ stage().summary }}</p>
          <ul>
            @for (topic of stage().topics; track topic) {
              <li>{{ topic }}</li>
            }
          </ul>
          <div class="foot">
            <span class="volume">{{ stage().volume }}</span>
            @if (done()) {
              <span class="done">✓ クリア済み</span>
            }
            <ion-button shape="round" (click)="open(stage().path)">{{ startLabel() }}</ion-button>
          </div>
        </div>
      </div>
    </ion-card>
  `,
})
export class StageCard {
  readonly stage = input.required<StageInfo>();
  readonly number = input.required<number>();
  readonly progress = inject(Progress);
  readonly nav = inject(NavController);
  readonly done = computed(() => this.progress.isDone(this.stage().key));
  readonly started = computed(() => this.progress.isStarted(this.stage().key));
  readonly startLabel = computed(() => (this.done() ? '見直す →' : openLabel(this.started())));

  open(path: string): void {
    void this.nav.navigateRoot(path, { animated: false });
  }
}

function openLabel(started: boolean): string {
  return started ? 'つづける →' : 'はじめる →';
}
