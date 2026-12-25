import { Component, computed, inject, input, output } from '@angular/core';
import { IonButton, IonCard, NavController } from '@ionic/angular';
import { StageInfo } from '../../../core/stages';
import { CheckedItem, CheckList } from '../../../shared/quiz/check-list';
import { LessonItem } from '../content/lesson-item';
import { LessonSession } from '../lesson-session';

/** もう片方のステージ。案内しないときは undefined */
type Other = StageInfo | undefined;

/** ステージを終えたあとの画面。得点と、付いた名前の一覧 */
@Component({
  selector: 'app-lesson-done',
  imports: [IonCard, IonButton, CheckList],
  styleUrl: './done-view.css',
  template: `
    <ion-card>
      <div class="card-body">
        <h2 tabindex="-1" data-anchor="item-title">
          {{ stage().name }}「{{ stage().title }}」クリア
        </h2>
        <p class="score">
          1問目で当てた項目 {{ session().q1Correct }} / {{ items().length }} ・
          3問目を一発で解いた項目 {{ session().q3FirstTry }} / {{ items().length }}
        </p>
        <p class="lead">
          各項目で、なぜ必要かに気づき、平たい言葉の操作で解決を体験し、最後に用語と記法を使って解きました。
        </p>
        <app-check-list [items]="checks()" />
        <div class="actions">
          @if (other(); as next) {
            <ion-button shape="round" (click)="open(next.path)">
              {{ next.name }}「{{ next.title }}」へ →
            </ion-button>
          }
          <ion-button fill="outline" shape="round" (click)="restart.emit()"
            >もう一度やる</ion-button
          >
        </div>
      </div>
    </ion-card>
  `,
})
export class DoneView {
  readonly stage = input.required<StageInfo>();
  readonly session = input.required<LessonSession>();
  readonly items = input.required<readonly LessonItem[]>();
  readonly other = input<Other>(undefined);
  readonly restart = output();
  readonly nav = inject(NavController);
  readonly checks = computed(() => this.items().map(toCheck));

  open(path: string): void {
    void this.nav.navigateRoot(path, { animated: false });
  }
}

function toCheck(item: LessonItem): CheckedItem {
  return { name: item.concept, code: item.code };
}
