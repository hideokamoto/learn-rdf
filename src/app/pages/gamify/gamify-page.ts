import { Component, inject, signal } from '@angular/core';
import { IonButton, IonContent, IonHeader, IonToolbar, NavController } from '@ionic/angular';
import { CollectionGame } from './collection-game';
import { DungeonGame } from './dungeon-game';
import { RushGame } from './rush-game';

type GameMode = 'rush' | 'collection' | 'dungeon';

interface ModeInfo {
  readonly key: GameMode;
  readonly label: string;
  readonly copy: string;
}

const MODES: readonly ModeInfo[] = [
  { key: 'rush', label: 'A ラッシュ', copy: '反射・コンボ・短い達成感' },
  { key: 'collection', label: 'B コレクション', copy: '報酬・図鑑・集めたくなる' },
  { key: 'dungeon', label: 'C ダンジョン', copy: '探索・制約・自分で発見' },
];

@Component({
  selector: 'app-gamify-page',
  imports: [IonHeader, IonToolbar, IonContent, IonButton, RushGame, CollectionGame, DungeonGame],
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
          <h1>遊んでいたら、RDFの考え方が手に入る</h1>
          <p>
            学習画面に説明を足すのではなく、遊びの中で同じ判断を繰り返させる3案です。それぞれ別のドーパミン回路を試します。
          </p>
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
          <app-rush-game />
        </div>
        <div data-game-panel="collection" [hidden]="current() !== 'collection'">
          <app-collection-game />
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
