import { Component, inject, input } from '@angular/core';
import { IonButton, IonToolbar, NavController } from '@ionic/angular';
import { Scroller } from '../../../core/browser/scroller';

/** ナビのすぐ下に貼りつく帯。戻り先・いまの位置・前提データへの近道・進み具合 */
@Component({
  selector: 'app-lesson-toolbar',
  imports: [IonToolbar, IonButton],
  styleUrl: './lesson-toolbar.css',
  template: `
    <ion-toolbar>
      <div class="bar">
        <ion-button fill="clear" size="small" (click)="home()">← ステージ選択</ion-button>
        <p class="meta">
          <span class="aside">{{ aside() }}</span>{{ meta() }}
        </p>
        @if (jump()) {
          <ion-button fill="clear" size="small" (click)="toPremise()"> 前提データ ↑ </ion-button>
        }
      </div>
      <div class="progress"><div class="done" [style.width.%]="percent()"></div></div>
    </ion-toolbar>
  `,
})
export class LessonToolbar {
  /** 狭い画面では隠す、ステージの名前 */
  readonly aside = input('');
  readonly meta = input.required<string>();
  readonly percent = input.required<number>();
  /** 前提データへ戻る近道を出すか */
  readonly jump = input(false);
  readonly nav = inject(NavController);
  readonly scroller = inject(Scroller);

  home(): void {
    void this.nav.navigateRoot('/', { animated: false });
  }

  toPremise(): void {
    this.scroller.reveal('premise', 'start');
  }
}
