import { Component, inject } from '@angular/core';
import { IonButton, IonContent, NavController } from '@ionic/angular';
import { Progress } from '../../core/progress/progress';
import { STAGES } from '../../core/stages';
import { StageHeader } from '../../shared/frame/stage-header';
import { ResetButton } from './reset-button';
import { StageCard } from './stage-card';

@Component({
  selector: 'app-home',
  imports: [IonContent, IonButton, StageHeader, StageCard, ResetButton],
  styleUrl: './home.css',
  template: `
    <app-stage-header current="home" />
    <ion-content>
      <div class="page">
        <div class="story">
          <h1>知らない用語は、後から付いてくる</h1>
          <p class="lead">
            RDFを知らない人のための、手を動かす教材です。説明を先に読むのではなく、<b>操作して、結果が変わるのを見て、その直後に名前が付きます</b>。チュートリアルからステージ4まで、全5部・60問を順に進めます。
          </p>
          <p class="flow" aria-hidden="true">
            @for (step of flow; track step) {
              <span>{{ step }}</span>
            }
          </p>
          <p class="note">
            どこからでも始められますが、順番に進めるのがおすすめです。
            @if (progress.storage.available()) {
              進み具合はこのブラウザに保存されます。途中で閉じても、続きから始められます。
            } @else {
              このブラウザでは保存が使えないため、進み具合はページを開いている間だけ残ります。
            }
          </p>
          <div class="lab">
            <div>
              <p class="lab-kicker">実験中</p>
              <h2>遊んで学ぶ3つのプロトタイプ</h2>
              <p>反射アクション、ガチャ収集、カードバトル。勉強よりゲームの性質を強めた方向性を試せます。</p>
            </div>
            <ion-button (click)="openLab()">遊んでみる →</ion-button>
          </div>
          @if (progress.hasStarted()) {
            <app-reset-button />
          }
        </div>
        <div class="stages">
          @for (stage of stages; track stage.key) {
            <app-stage-card [stage]="stage" [number]="$index + 1" />
          }
        </div>
      </div>
    </ion-content>
  `,
})
export class Home {
  readonly progress = inject(Progress);
  readonly nav = inject(NavController);
  readonly stages = STAGES;
  readonly flow = [
    'チュートリアル',
    'ステージ1 確認',
    'ステージ2 予想',
    'ステージ3 欠けを扱う',
    'ステージ4 ルールを足す',
  ];

  openLab(): void {
    void this.nav.navigateRoot('/gamify', { animated: false });
  }
}
