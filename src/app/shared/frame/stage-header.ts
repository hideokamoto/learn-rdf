import { Component, inject, input } from '@angular/core';
import {
  IonHeader,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { Progress } from '../../core/progress/progress';
import { StageKey } from '../../core/progress/stage-key';
import { STAGES } from '../../core/stages';

type ViewKey = StageKey | 'home';

/** どの画面でも一番上に出る、ホームと5つのステージの切り替え */
@Component({
  selector: 'app-stage-header',
  imports: [IonHeader, IonToolbar, IonSegment, IonSegmentButton, IonLabel],
  styleUrl: './stage-header.css',
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-segment
          scrollable
          aria-label="ステージ選択"
          [value]="current()"
          (ionChange)="open($event.detail.value)"
        >
          <ion-segment-button value="home">
            <ion-label>ホーム</ion-label>
          </ion-segment-button>
          @for (stage of stages; track stage.key) {
            <ion-segment-button [value]="stage.key">
              <ion-label>
                {{ stage.name }}
                @if (progress.isDone(stage.key)) {
                  <span role="img" aria-label="クリア済み">✓</span>
                }
              </ion-label>
            </ion-segment-button>
          }
        </ion-segment>
      </ion-toolbar>
      <ng-content />
    </ion-header>
  `,
})
export class StageHeader {
  readonly current = input.required<ViewKey>();
  readonly progress = inject(Progress);
  readonly nav = inject(NavController);
  readonly stages = STAGES;

  /** 選択の変化で移る。click はキーボードの Enter では起きない */
  open(key: unknown): void {
    const path = STAGES.find((stage) => stage.key === key)?.path ?? '/';
    void this.nav.navigateRoot(path, { animated: false });
  }
}
