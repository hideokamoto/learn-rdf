import { Component, input } from '@angular/core';
import { IonItem, IonList } from '@ionic/angular';

export interface CheckedItem {
  readonly name: string;
  readonly detail?: string;
  readonly code?: string;
}

/** ステージの終わりに、できたことを並べる */
@Component({
  selector: 'app-check-list',
  imports: [IonList, IonItem],
  styleUrl: './check-list.css',
  template: `
    <ion-list>
      @for (item of items(); track item.name) {
        <ion-item>
          <span slot="start" class="check">✓</span>
          <div class="text">
            <strong>{{ item.name }}</strong>
            @if (item.detail) {
              <p>{{ item.detail }}</p>
            }
            @if (item.code) {
              <code>{{ item.code }}</code>
            }
          </div>
        </ion-item>
      }
    </ion-list>
  `,
})
export class CheckList {
  readonly items = input.required<readonly CheckedItem[]>();
}
