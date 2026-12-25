import { Component, output } from '@angular/core';
import { IonButton } from '@ionic/angular';
import { CheckList } from '../../../shared/quiz/check-list';
import { AGAIN_LABEL, END_NAME, FINISH_ITEMS, FINISH_NOTE, FINISH_TITLE } from '../tutorial-steps';

/** おわり画面。講義をやり直さず、やったことだけを並べる */
@Component({
  selector: 'app-finish-panel',
  imports: [IonButton, CheckList],
  styleUrl: './finish-panel.css',
  template: `
    <p class="kicker">{{ kicker }}</p>
    <h2 data-anchor="title" tabindex="-1">{{ title }}</h2>
    <app-check-list [items]="items" />
    <p class="lead">{{ note }}</p>
    <ion-button expand="block" shape="round" (click)="again.emit()">{{ label }}</ion-button>
  `,
})
export class FinishPanel {
  readonly again = output();
  readonly kicker = END_NAME;
  readonly title = FINISH_TITLE;
  readonly items = FINISH_ITEMS;
  readonly note = FINISH_NOTE;
  readonly label = AGAIN_LABEL;
}
