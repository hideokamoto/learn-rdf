import { Component, computed, signal } from '@angular/core';
import { IonButton, IonCard } from '@ionic/angular';
import { answerRush, RUSH_QUESTIONS, rushPrompt, startRush } from './gamify-session';

@Component({
  selector: 'app-rush-game',
  imports: [IonCard, IonButton],
  styleUrl: './rush-game.css',
  template: `
    <ion-card>
      <div class="card-body">
        <header class="game-head">
          <div>
            <p class="kicker">パターンA / アーケード</p>
            <h2>トリプルラッシュ</h2>
          </div>
          <div class="score" aria-label="スコア">
            <span>SCORE</span>
            <strong>{{ state().score }}</strong>
          </div>
        </header>
        <div class="hud" aria-label="成績">
          <span>COMBO ×{{ state().combo }}</span>
          <span>BEST ×{{ state().bestCombo }}</span>
          <span>{{ state().index }} / {{ total }}</span>
        </div>
        @if (prompt(); as question) {
          <section class="lane" [class.flash-ok]="state().lastTone === 'ok'" [class.flash-ng]="state().lastTone === 'ng'">
            <p class="cue">述語を叩いて文を完成させろ</p>
            <div class="triple" aria-label="完成させるトリプル">
              <span class="term noun">{{ question.subject }}</span>
              <span class="hole">?</span>
              <span class="term object">{{ question.object }}</span>
            </div>
            <div class="choices">
              @for (choice of question.choices; track choice) {
                <ion-button size="large" (click)="answer(choice)">{{ choice }}</ion-button>
              }
            </div>
            <p class="lesson">{{ question.lesson }}</p>
          </section>
        } @else {
          <section class="result">
            <p class="clear">STAGE CLEAR</p>
            <h3>{{ resultTitle() }}</h3>
            <p>正解 {{ state().hits }} / {{ total }}・最高コンボ ×{{ state().bestCombo }}</p>
            <p class="lesson">速く押す快感の中に、主語・述語・目的語の型を埋め込む案です。</p>
            <ion-button (click)="restart()">もう一度遊ぶ</ion-button>
          </section>
        }
      </div>
    </ion-card>
  `,
})
export class RushGame {
  readonly state = signal(startRush());
  readonly total = RUSH_QUESTIONS.length;
  readonly prompt = computed(() => rushPrompt(this.state()));
  readonly resultTitle = computed(() => (this.state().hits === this.total ? 'パーフェクト！文が手に入った' : '反射神経にRDFが乗った'));

  answer(choice: string): void {
    this.state.update((state) => answerRush(state, choice));
  }

  restart(): void {
    this.state.set(startRush());
  }
}
