import { Component, computed, inject, input } from '@angular/core';
import { IonButton, IonCard, NavController } from '@ionic/angular';
import { Progress } from '../../core/progress/progress';
import { StageKey } from '../../core/progress/stage-key';
import { stageAfter, StageInfo, stageOf } from '../../core/stages';

/** ステージを終えたときに出る、次の行き先 */
@Component({
  selector: 'app-next-banner',
  imports: [IonCard, IonButton],
  styleUrl: './next-banner.css',
  template: `
    <ion-card>
      <div class="card-body">
        <p>
          {{ info().name }} クリア ✓<br />
          {{ message() }}
        </p>
        <div class="actions">
          <ion-button fill="outline" shape="round" (click)="open('/')">一覧へ戻る</ion-button>
          @if (next(); as next) {
            <ion-button shape="round" (click)="open(next.path)">{{ next.name }}へ →</ion-button>
          }
        </div>
      </div>
    </ion-card>
  `,
})
export class NextBanner {
  readonly stage = input.required<StageKey>();
  readonly progress = inject(Progress);
  readonly nav = inject(NavController);

  readonly info = computed(() => stageOf(this.stage()));
  readonly next = computed(() => stageAfter(this.stage()));
  readonly message = computed(() => nextMessage(this.next()) ?? leftMessage(this.progress.left()));

  open(path: string): void {
    void this.nav.navigateRoot(path, { animated: false });
  }
}

function nextMessage(next: StageInfo | undefined): string | undefined {
  return next && `次は${next.name}「${next.title}」です。`;
}

function leftMessage(left: readonly StageKey[]): string {
  const names = left.map((key) => stageOf(key).name).join('、');
  return names ? `まだのステージ：${names}` : 'チュートリアルからステージ4まで、全部終わりました。';
}
