import { Component, inject, signal } from '@angular/core';
import { IonButton, IonContent, IonHeader, IonToolbar, NavController } from '@ionic/angular';
import { DungeonGame } from './dungeon/dungeon-game';
import { GachaGame } from './gacha/gacha-game';
import { RushGame } from './rush/rush-game';

type GameMode = 'rush' | 'collection' | 'dungeon';

interface ModeInfo {
  readonly key: GameMode;
  readonly label: string;
  readonly copy: string;
}

const MODES: readonly ModeInfo[] = [
  { key: 'rush', label: 'A ラッシュ', copy: '時間制限・ライフ・フィーバー' },
  { key: 'collection', label: 'B ガチャ', copy: 'ランダム報酬・セット完成・XP循環' },
  { key: 'dungeon', label: 'C バトル', copy: 'HP・スキルカード・報酬分岐' },
];

@Component({
  selector: 'app-gamify-page',
  imports: [IonHeader, IonToolbar, IonContent, IonButton, RushGame, GachaGame, DungeonGame],
  styleUrl: './gamify-page.css',
  template: `
    <ion-header>
      <ion-toolbar>
        <div class="bar">
          <p class="logo">RDFゲーム実験室</p>
          <ion-button fill="outline" (click)="home()">教材ホームへ</ion-button>
        </div>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="page">
        <header class="hero">
          <p class="eyebrow">GAME PROTOTYPES</p>
          <p>説明を読む画面ではなく、勝敗・報酬・リスクの中でRDF判断を繰り返す3案です。</p>
        </header>
        <div class="mode-tabs" role="tablist" aria-label="プロトタイプ切り替え">
          @for (mode of modes; track mode.key) {
            <button
              type="button"
              role="tab"
              class="mode-tab"
              [class.active]="current() === mode.key"
              [attr.aria-selected]="current() === mode.key"
              (click)="select(mode.key)"
            >
              <strong>{{ mode.label }}</strong>
              <span>{{ mode.copy }}</span>
            </button>
          }
        </div>
        <div data-game-panel="rush" [hidden]="current() !== 'rush'">
          <app-rush-game [active]="current() === 'rush'" />
        </div>
        <div data-game-panel="collection" [hidden]="current() !== 'collection'">
          <app-gacha-game />
        </div>
        <div data-game-panel="dungeon" [hidden]="current() !== 'dungeon'">
          <app-dungeon-game />
        </div>
      </div>
    </ion-content>
  `,
})
export class GamifyPage {
  readonly nav = inject(NavController);
  readonly modes = MODES;
  readonly current = signal<GameMode>('rush');

  select(mode: GameMode): void {
    this.current.set(mode);
  }

  home(): void {
    void this.nav.navigateRoot('/', { animated: false });
  }
}
