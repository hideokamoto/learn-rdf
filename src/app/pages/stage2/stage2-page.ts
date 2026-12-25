import { Component, computed, inject } from '@angular/core';
import { IonCard } from '@ionic/angular';
import { StageFrame } from '../../shared/frame/stage-frame';
import { Stepper } from '../../shared/quiz/stepper';
import { FinishCard } from './parts/finish-card';
import { QuestionCard } from './parts/question-card';
import { QUESTIONS, TRAIL } from './stage2-data';
import { Stage2Store } from './stage2-store';

/** ステージ2。6問とも、予想を固定してから動かして確かめる */
@Component({
  selector: 'app-stage2-page',
  imports: [StageFrame, IonCard, Stepper, QuestionCard, FinishCard],
  styleUrl: './stage2-page.css',
  template: `
    <app-stage-frame stage="s2" [finished]="store.finished()">
      <p class="lead">
        知識を当てる問題ではありません。各問、まず<strong>予想を固定</strong>してから、実際に動かして確かめます。予想が外れた場所に、RDFの効きどころがあります。外れるほど学べる設計です。
      </p>
      <ion-card>
        <div class="card-body">
          <app-stepper [names]="names" [done]="cleared()">
            <span class="count"
              ><b>{{ shownNumber() }}</b> / {{ total }} 問</span
            >
            <span class="hits"
              >予想的中 <b>{{ hits() }}</b> 回</span
            >
          </app-stepper>
        </div>
      </ion-card>
      @if (store.question(); as question) {
        <app-question-card [question]="question" />
      }
      @if (store.finished()) {
        <app-finish-card />
      }
    </app-stage-frame>
  `,
})
export class Stage2Page {
  readonly store = inject(Stage2Store);
  readonly names = TRAIL;
  readonly total = QUESTIONS.length;

  readonly hits = computed(() => this.store.session().hits);
  readonly cleared = computed(() => this.store.session().q - 1);
  readonly shownNumber = computed(() => Math.min(this.store.session().q, this.total));
}
