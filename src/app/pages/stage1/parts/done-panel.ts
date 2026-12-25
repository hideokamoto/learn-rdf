import { Component, inject } from '@angular/core';
import { IonButton, IonCard } from '@ionic/angular';
import { Scroller } from '../../../core/browser/scroller';
import { CheckedItem, CheckList } from '../../../shared/quiz/check-list';
import { Question, QUESTIONS } from '../stage1-data';
import { Stage1Store } from '../stage1-store';

function proof(question: Question): CheckedItem {
  const { concept, proved } = question;
  return { name: concept, detail: proved };
}

/** 6問すべて正解したあとの結果 */
@Component({
  selector: 'app-done-panel',
  imports: [IonCard, IonButton, CheckList],
  styleUrl: './done-panel.css',
  template: `
    <ion-card>
      <section class="card-body" aria-label="全問クリア">
        <p class="badge" aria-hidden="true">✓</p>
        <h2 tabindex="-1" data-anchor="q">全6項目クリア</h2>
        <p class="sub">チュートリアルでやったことを、全部自分の手で確かめられました。</p>
        <app-check-list [items]="items" />
        <div class="stats">
          <p class="stat">
            <b>{{ view().misses }}</b><span>ミス</span>
          </p>
          <p class="stat">
            <b>{{ view().hintsUsed }}</b><span>ヒント使用</span>
          </p>
        </div>
        <ion-button fill="outline" shape="round" (click)="again()"> 最初からもう一度 </ion-button>
      </section>
    </ion-card>
  `,
})
export class DonePanel {
  readonly store = inject(Stage1Store);
  readonly scroller = inject(Scroller);
  readonly view = this.store.session;
  readonly items = QUESTIONS.map((question) => proof(question));

  again(): void {
    this.store.restart();
    this.scroller.enter('q');
  }
}
