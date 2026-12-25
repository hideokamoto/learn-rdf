import { Component, input, output } from '@angular/core';
import { IonButton } from '@ionic/angular';
import { Mark } from './option';
import { Shake } from './shake';

/** 言葉の役割。色で見分ける */
export type WordTone = 'plain' | 'noun' | 'verb' | 'name';

/** 押して使う言葉カード。何枚か横に並べる */
@Component({
  selector: 'app-word-button',
  imports: [IonButton, Shake],
  styleUrl: './word-button.css',
  template: `
    <ion-button
      fill="outline"
      shape="round"
      [class]="tone() + ' ' + mark()"
      [disabled]="disabled()"
      [attr.aria-pressed]="toggle() ? mark() !== 'idle' && mark() !== 'missed' : null"
      [appShake]="shakes()"
      (click)="choose.emit()"
    >
      <ng-content />
    </ion-button>
  `,
})
export class WordButton {
  readonly tone = input<WordTone>('plain');
  readonly mark = input<Mark>('idle');
  readonly disabled = input(false);
  /** 選ぶ・外すを切り替えるカードなら true */
  readonly toggle = input(false);
  /** 間違って押された回数。増えるたびに首を振る */
  readonly shakes = input(0);
  readonly choose = output();
}
