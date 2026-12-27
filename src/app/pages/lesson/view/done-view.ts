import { Component, computed, input, output } from '@angular/core';
import { StageInfo } from '../../../core/stages';
import type { LessonStage, ShareResult } from '../../../core/share/share';
import { CompletionCard } from '../../../shared/completion/completion-card';
import { CheckedItem, CheckList } from '../../../shared/quiz/check-list';
import { LessonItem } from '../content/lesson-item';
import { LessonSession } from '../lesson-session';

/** もう片方のステージ。案内しないときは undefined */
type Other = StageInfo | undefined;

/** ステージを終えたあとの画面。得点と、付いた名前の一覧 */
@Component({
  selector: 'app-lesson-done',
  imports: [CompletionCard, CheckList],
  styleUrl: './done-view.css',
  template: `
    <app-completion-card
      [stage]="stage().key"
      [other]="other()"
      [share]="share()"
      anchor="item-title"
      (again)="restart.emit()"
    >
      <p class="score">
        1問目で当てた項目 {{ session().q1Correct }} / {{ items().length }} ・
        3問目を一発で解いた項目 {{ session().q3FirstTry }} / {{ items().length }}
      </p>
      <p class="lead">
        各項目で、なぜ必要かに気づき、平たい言葉の操作で解決を体験し、最後に用語と記法を使って解きました。
      </p>
      <app-check-list [items]="checks()" />
    </app-completion-card>
  `,
})
export class DoneView {
  readonly stage = input.required<StageInfo>();
  readonly session = input.required<LessonSession>();
  readonly items = input.required<readonly LessonItem[]>();
  readonly other = input<Other>(undefined);
  readonly restart = output();
  readonly checks = computed(() => this.items().map(toCheck));
  readonly share = computed(() => shareOf(this.stage().key as LessonStage, this.session()));
}

function toCheck(item: LessonItem): CheckedItem {
  return { name: item.concept, code: item.code };
}

function shareOf(stage: LessonStage, session: LessonSession): ShareResult {
  return { stage, q1: session.q1Correct, q3: session.q3FirstTry };
}
