import { Component, computed, input } from '@angular/core';
import { IonBadge } from '@ionic/angular';
import { TripleView } from '../../../shared/triple/triple-view';
import { KIND_LABELS, KIND_ORDER, LessonFinal, LineKind } from '../content/lesson-item';

/** 3問目を解いたあとに見せる、出来上がったグラフと .ttl の姿 */
@Component({
  selector: 'app-lesson-final',
  imports: [IonBadge, TripleView],
  styleUrl: './final-view.css',
  template: `
    <h3>解き終わったあとの姿</h3>
    <p class="lead">{{ final().note }}</p>
    <p class="data-label">出来上がったグラフ（点と矢印）</p>
    <p class="legend">
      @for (kind of legend(); track kind) {
        <ion-badge [class]="kind">{{ labels[kind] }}</ion-badge>
      }
    </p>
    <div class="data-box">
      @for (line of final().graph; track $index) {
        <app-triple [triple]="line.triple">
          <ion-badge [class]="line.kind">{{ labels[line.kind] }}</ion-badge>
        </app-triple>
      }
    </div>
    <p class="data-label">{{ final().ttlLabel }}</p>
    <p class="note">
      &#64;prefix の行は、ex:
      のような名前札の置き場所を先に宣言する行です。それ以外の1行が、グラフの矢印1本（文1つ）に対応します。
    </p>
    <pre class="ttl">{{ final().ttl }}</pre>
    @if (final().query) {
      <p class="data-label">{{ final().queryLabel }}</p>
      <pre class="ttl">{{ final().query }}</pre>
    }
    @if (final().ttlNote) {
      <p class="note">{{ final().ttlNote }}</p>
    }
  `,
})
export class FinalView {
  readonly final = input.required<LessonFinal>();
  readonly labels = KIND_LABELS;
  readonly legend = computed(() => legendOf(this.final().graph.map((line) => line.kind)));
}

function legendOf(kinds: readonly LineKind[]): readonly LineKind[] {
  return KIND_ORDER.filter((kind) => kinds.includes(kind));
}
