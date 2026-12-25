import { Component, computed, inject } from '@angular/core';
import { IonCard } from '@ionic/angular';
import { StageFrame } from '../../shared/frame/stage-frame';
import { Stepper } from '../../shared/quiz/stepper';
import { DonePanel } from './parts/done-panel';
import { QuizCard } from './parts/quiz-card';
import { CONCEPTS } from './stage1-data';
import { isDone } from './stage1-session';
import { Stage1Store } from './stage1-store';

@Component({
  selector: 'app-stage1-page',
  imports: [IonCard, StageFrame, Stepper, QuizCard, DonePanel],
  styleUrl: './stage1-page.css',
  template: `
    <app-stage-frame stage="s1" [finished]="done()">
      <p class="lead">
        チュートリアルでやった<strong>6つの項目</strong>を、1つずつ手を動かして確認します。<strong>正解するまで次へ進めません。</strong>間違えても大丈夫、その場で理由が出ます。
      </p>
      <ion-card>
        <div class="card-body">
          <app-stepper [names]="concepts" [done]="view().cleared">
            <span class="count"
              ><b>{{ view().cleared }}</b> / 6 クリア</span
            >
            <span class="miss">ミス {{ view().misses }}回</span>
          </app-stepper>
        </div>
      </ion-card>
      @if (done()) {
        <app-done-panel />
      } @else {
        <app-quiz-card />
      }
    </app-stage-frame>
  `,
})
export class Stage1Page {
  readonly store = inject(Stage1Store);
  readonly view = this.store.session;
  readonly done = computed(() => isDone(this.view()));
  readonly concepts = CONCEPTS;
}
