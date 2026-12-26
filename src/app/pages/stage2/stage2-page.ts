import { Component, computed, inject } from '@angular/core';
import { StageFrame } from '../../shared/frame/stage-frame';
import { FinishCard } from './parts/finish-card';
import { QuestionCard } from './parts/question-card';
import { QuestionStory } from './parts/question-story';
import { ProgressView } from '../../shared/progress/progress-meter';
import { QUESTIONS } from './stage2-data';
import { Stage2Store } from './stage2-store';

/** ステージ2。6問とも、予想を固定してから動かして確かめる */
@Component({
  selector: 'app-stage2-page',
  imports: [StageFrame, QuestionStory, QuestionCard, FinishCard],
  template: `
    <app-stage-frame stage="s2" [meter]="meter()" [finished]="store.finished()">
      <ng-container story>
        <p>
          知識を当てる問題ではありません。各問、まず<strong>予想を固定</strong>してから、実際に動かして確かめます。予想が外れた場所に、RDFの効きどころがあります。外れるほど学べる設計です。
        </p>
        @if (store.question(); as question) {
          <app-question-story [question]="question" />
        }
      </ng-container>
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
  readonly meter = computed(() => meterOf(this.store.session()));
}

function meterOf({ q, hits }: { readonly q: number; readonly hits: number }): ProgressView {
  const total = QUESTIONS.length;
  const label = `問 ${Math.min(q, total)} / ${total}`;
  return { label, detail: `予想的中 ${hits}回`, done: q - 1, total };
}
