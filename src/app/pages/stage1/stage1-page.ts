import { Component, computed, inject } from '@angular/core';
import { StageFrame } from '../../shared/frame/stage-frame';
import { DonePanel } from './parts/done-panel';
import { QuizCard } from './parts/quiz-card';
import { CONCEPTS } from './stage1-data';
import { isDone } from './stage1-session';
import { Stage1Store } from './stage1-store';

@Component({
  selector: 'app-stage1-page',
  imports: [StageFrame, QuizCard, DonePanel],
  styleUrl: './stage1-page.css',
  template: `
    <app-stage-frame stage="s1" [meter]="meter()" [finished]="done()">
      <p class="lead" story>
        チュートリアルでやった<strong>6つの項目</strong>を、1つずつ手を動かして確認します。<strong>正解するまで次へ進めません。</strong>間違えても大丈夫、その場で理由が出ます。
      </p>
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
  readonly meter = computed(() => ({
    label: `項目 ${Math.min(this.view().cleared + 1, CONCEPTS.length)} / ${CONCEPTS.length}`,
    detail: `ミス ${this.view().misses}回`,
    done: this.view().cleared,
    total: CONCEPTS.length,
  }));
}
