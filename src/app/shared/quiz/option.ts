import { Component, input, output } from '@angular/core';
import { IonButton } from '@ionic/angular';

/** chosen は選んだだけで正誤を伏せている状態、missed は選ばなかった正解 */
export type Mark = 'idle' | 'chosen' | 'right' | 'wrong' | 'missed';

/** 文で答える選択肢。1行に1つ並べる */
@Component({
  selector: 'app-option',
  imports: [IonButton],
  styleUrl: './option.css',
  template: `
    <ion-button
      expand="block"
      fill="outline"
      [class]="mark()"
      [disabled]="disabled()"
      [attr.aria-pressed]="mark() !== 'idle' && mark() !== 'missed'"
      (click)="choose.emit()"
    >
      <span class="body">
        <span class="mark" aria-hidden="true">
          @switch (mark()) {
            @case ('right') {
              ✓
            }
            @case ('wrong') {
              ✕
            }
          }
        </span>
        <span><ng-content /></span>
      </span>
    </ion-button>
  `,
})
export class Option {
  readonly mark = input<Mark>('idle');
  readonly disabled = input(false);
  readonly choose = output();
}
