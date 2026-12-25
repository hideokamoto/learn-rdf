import { Component, computed, inject } from '@angular/core';
import { IonButton, IonCard } from '@ionic/angular';
import { Scroller } from '../../../core/browser/scroller';
import { CheckList } from '../../../shared/quiz/check-list';
import { FINAL_MESSAGES, FINISH, LEARNED, QUESTIONS } from '../stage2-data';
import { Stage2Store } from '../stage2-store';

/** 全部終えたあとの画面。的中の数と、名前の付いた6つを並べる */
@Component({
  selector: 'app-finish-card',
  imports: [IonCard, IonButton, CheckList],
  styleUrl: './finish-card.css',
  template: `
    <ion-card>
      <div class="card-body">
        <p class="step">{{ finish.step }}</p>
        <h2 tabindex="-1" data-anchor="heading">{{ finish.title }}</h2>
        <p class="score">
          予想的中 <b>{{ hits() }}</b> / {{ total }}
        </p>
        <p class="message">{{ message() }}</p>
        <app-check-list [items]="learned" />
        <ion-button expand="block" shape="round" fill="outline" (click)="again()">
          {{ finish.again }}
        </ion-button>
      </div>
    </ion-card>
  `,
})
export class FinishCard {
  readonly store = inject(Stage2Store);
  readonly scroller = inject(Scroller);
  readonly finish = FINISH;
  readonly learned = LEARNED;
  readonly total = QUESTIONS.length;

  readonly hits = computed(() => this.store.session().hits);
  readonly message = computed(() => FINAL_MESSAGES[this.hits()]);

  again(): void {
    this.store.restart();
    this.scroller.enter('heading');
  }
}
