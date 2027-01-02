import { Component, computed, signal } from '@angular/core';
import { IonButton, IonCard } from '@ionic/angular';
import {
  answerCollection,
  canOpenCollectionPack,
  collectionCardOf,
  collectionQuestionOf,
  COLLECTION_CARDS,
  openCollectionPack,
  startCollection,
} from './gamify-session';

@Component({
  selector: 'app-collection-game',
  imports: [IonCard, IonButton],
  styleUrl: './collection-game.css',
  template: `
    <ion-card>
      <div class="card-body">
        <header class="game-head">
          <div>
            <p class="kicker">パターンB / コレクション</p>
            <h2>グラフ図鑑ガチャ</h2>
          </div>
          <div class="wallet" aria-label="所持品">
            <span>かけら {{ state().shards }}</span>
            <span>XP {{ state().xp }}</span>
          </div>
        </header>
        <div class="layout">
          <section class="quiz">
            <p class="cue">正解してかけらをため、概念カードを引く</p>
            <h3>{{ question().title }}</h3>
            <div class="choices">
              @for (choice of question().choices; track choice) {
                <ion-button fill="outline" [class.pick-ok]="state().lastTone === 'ok'" (click)="answer(choice)">
                  {{ choice }}
                </ion-button>
              }
            </div>
            <p class="fact" [class.show]="state().lastTone === 'ok'">{{ state().lastFact }}</p>
          </section>
          <section class="pack">
            <div class="machine" [class.ready]="canOpen()">
              <span class="orb" aria-hidden="true"></span>
              <p>{{ packLabel() }}</p>
              <ion-button [disabled]="!canOpen()" (click)="open()">パックを開ける</ion-button>
            </div>
            @if (lastCard(); as card) {
              <article class="reveal" [class.sr]="card.rarity === 'SR'">
                <p class="rarity">{{ card.rarity }}</p>
                <h3>{{ card.name }}</h3>
                <p>{{ card.text }}</p>
                @if (state().lastDuplicate) {
                  <p class="duplicate">重複 → XP+80</p>
                }
              </article>
            }
          </section>
        </div>
        <section class="book" aria-label="図鑑">
          <div class="book-head">
            <h3>概念図鑑</h3>
            <span>{{ state().collection.length }} / {{ cards.length }}</span>
          </div>
          <div class="cards">
            @for (card of cards; track card.id) {
              <article class="mini" [class.owned]="owned(card.id)">
                <span>{{ card.rarity }}</span>
                <strong>{{ owned(card.id) ? card.name : '？？？' }}</strong>
              </article>
            }
          </div>
        </section>
      </div>
    </ion-card>
  `,
})
export class CollectionGame {
  readonly state = signal(startCollection());
  readonly cards = COLLECTION_CARDS;
  readonly question = computed(() => collectionQuestionOf(this.state()));
  readonly canOpen = computed(() => canOpenCollectionPack(this.state()));
  readonly lastCard = computed(() => collectionCardOf(this.state()));
  readonly packLabel = computed(() => (this.canOpen() ? 'チャージ完了！' : `あと ${3 - this.state().shards} かけら`));

  answer(choice: string): void {
    this.state.update((state) => answerCollection(state, choice));
  }

  open(): void {
    this.state.update(openCollectionPack);
  }

  owned(id: string): boolean {
    return this.state().collection.includes(id);
  }
}
