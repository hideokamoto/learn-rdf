import { Component, computed, inject, input, output } from '@angular/core';
import { IonButton, IonCard, NavController } from '@ionic/angular';
import { Progress } from '../../core/progress/progress';
import { ShareResult, xShareUrl } from '../../core/share/share';
import { StageKey } from '../../core/progress/stage-key';
import { stageAfter, StageInfo, stageOf } from '../../core/stages';

type Other = StageInfo | undefined;

/** ステージを終えた画面。結果は中に書き、次の行き先もここにまとめる */
@Component({
  selector: 'app-completion-card',
  imports: [IonCard, IonButton],
  styleUrl: './completion-card.css',
  template: `
    <ion-card>
      <div class="card-body">
        <p class="kicker">{{ info().name }} クリア</p>
        <h2 tabindex="-1" [attr.data-anchor]="anchor()">{{ heading() || info().title }}</h2>
        <ng-content />
        <p class="message">{{ message() }}</p>
        <div class="foot">
          <ion-button fill="clear" (click)="open('/')">ホームへ</ion-button>
          <ion-button fill="outline" (click)="again.emit()">もう一度やる</ion-button>
          @if (xShare(); as href) {
            <ion-button fill="outline" [href]="href" target="_blank" rel="noopener noreferrer">
              Xで結果をシェア
            </ion-button>
          }
          @if (next(); as next) {
            <ion-button (click)="open(next.path)">{{ next.name }}へ →</ion-button>
          }
        </div>
      </div>
    </ion-card>
  `,
})
export class CompletionCard {
  readonly stage = input.required<StageKey>();
  readonly heading = input('');
  /** 画面の案内で使う、見出しの名前 */
  readonly anchor = input('title');
  /** 次のステージが無いときに案内する先 */
  readonly other = input<Other>(undefined);
  readonly share = input<ShareResult>();
  readonly again = output();
  readonly progress = inject(Progress);
  readonly nav = inject(NavController);

  readonly info = computed(() => stageOf(this.stage()));
  readonly next = computed(() => stageAfter(this.stage()) ?? this.other());
  readonly message = computed(() => nextMessage(this.next()) ?? leftMessage(this.progress.left()));
  readonly xShare = computed(() => xShareOf(this.share()));

  open(path: string): void {
    void this.nav.navigateRoot(path, { animated: false });
  }
}

function xShareOf(result: ShareResult | undefined): string | null {
  return result ? xShareUrl(result) : null;
}

function nextMessage(next: StageInfo | undefined): string | undefined {
  return next && `次は${next.name}「${next.title}」です。`;
}

function leftMessage(left: readonly StageKey[]): string {
  const names = left.map((key) => stageOf(key).name).join('、');
  return names ? `まだのステージ：${names}` : 'チュートリアルからステージ4まで、全部終わりました。';
}
