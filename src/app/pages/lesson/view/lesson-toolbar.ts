import { Component, inject } from '@angular/core';
import { IonButton } from '@ionic/angular';
import { Scroller } from '../../../core/browser/scroller';

/** 前提が上に流れる狭い画面で、戻るための近道 */
@Component({
  selector: 'app-lesson-toolbar',
  imports: [IonButton],
  styleUrl: './lesson-toolbar.css',
  template: `<ion-button fill="clear" size="small" (click)="toPremise()">前提データ ↑</ion-button>`,
})
export class LessonToolbar {
  readonly scroller = inject(Scroller);

  toPremise(): void {
    this.scroller.reveal('premise', 'start');
  }
}
