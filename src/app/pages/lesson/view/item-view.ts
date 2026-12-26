import { Component, computed, inject, input, output } from '@angular/core';
import { IonButton, IonCard } from '@ionic/angular';
import { Scroller } from '../../../core/browser/scroller';
import { Feedback } from '../../../shared/quiz/feedback';
import { Mark, Option } from '../../../shared/quiz/option';
import { LessonItem } from '../content/lesson-item';
import {
  actionMark,
  isOpen,
  LessonSession,
  Picked,
  q1Mark,
  q2Done,
  q3Mark,
} from '../lesson-session';
import { FinalView } from './final-view';
import { actionText, q1Text, q3Text } from './lesson-text';

/**
 * 1〜3問目が縦に並ぶ。前提は app-item-premise が出す。
 * 2問目は1問目に答えたら、3問目は2問目を解いたら、その下に現れる
 */
@Component({
  selector: 'app-lesson-item',
  imports: [IonCard, IonButton, Option, Feedback, FinalView],
  styleUrl: './item-view.css',
  template: `
    <ion-card>
      <div class="card-body">
        <p class="phase first">1問目：なぜ必要か気づく（答えた直後に正解と困りごと）</p>
        <div class="question-box">
          <p class="question-label">問題</p>
          <p>{{ item().q1 }}</p>
        </div>
        <p class="note">
          まず1つ選んでください。正解でも不正解でも、選んだ直後に正解と理由を全部出します。ここで足止めはしません。
        </p>
        <div class="options">
          @for (option of item().q1Options; track option.text) {
            <app-option
              [mark]="markQ1($index)"
              [disabled]="answered()"
              (choose)="pickQ1.emit($index)"
            >
              {{ option.text }}
            </app-option>
          }
        </div>
        <app-feedback data-anchor="q1-feedback" [message]="q1Message()" />
        @if (answered()) {
          <div class="answer">
            <p class="data-label">正解</p>
            <ul>
              @for (line of item().answer; track line) {
                <li>{{ line }}</li>
              }
            </ul>
          </div>
          <div class="why">
            <p class="data-label">何に困っているのか</p>
            <ul>
              @for (line of item().why; track line) {
                <li>{{ line }}</li>
              }
            </ul>
          </div>
          <div class="contrast">
            <p class="data-label">{{ item().contrastTitle }}</p>
            <ul>
              @for (line of item().contrast; track line) {
                <li>{{ line }}</li>
              }
            </ul>
            <p class="note">{{ item().contrastNote }}</p>
          </div>
          <div class="foot">
            <ion-button (click)="toQ2()">2問目へ（このページの下） ↓</ion-button>
          </div>
          <p class="note">
            2問目はすぐ下に続いています。前提データと1問目は残るので、いつでも見直せます。用語はまだ出しません。
          </p>
        }
      </div>
    </ion-card>

    @if (answered()) {
      <ion-card data-anchor="q2-section">
        <div class="card-body">
          <p class="phase second">2問目：解決を体験する（操作すると答えが変わる）</p>
          <div class="recap">
            <p class="data-label">1問目の困りごと</p>
            <p>{{ item().need }}</p>
          </div>
          <p class="lead">{{ item().q2Lead }}</p>
          <div class="result" data-anchor="q2-result" [class.changed]="acted()">
            <p class="data-label">{{ acted() ? '操作した結果' : 'いまの状態' }}</p>
            <ul>
              @for (line of resultLines(); track line) {
                <li>{{ line }}</li>
              }
            </ul>
          </div>
          <div class="question-box">
            <p class="question-label">操作</p>
            <p>{{ item().q2Prompt }}</p>
          </div>
          <div class="options">
            @for (action of item().actions; track action.text) {
              <app-option
                [mark]="markAction($index)"
                [disabled]="actionDone($index)"
                (choose)="pickAction.emit($index)"
              >
                {{ action.text }}
              </app-option>
            }
          </div>
          <app-feedback data-anchor="q2-feedback" [message]="q2Message()" />
          @if (solved()) {
            <div class="solved">
              <p class="data-label">解決できたこと</p>
              <p>{{ item().solved }}</p>
            </div>
            <div class="foot">
              <ion-button (click)="toQ3()">3問目へ（このページの下） ↓</ion-button>
            </div>
            <p class="note">
              3問目もすぐ下に続いています。いま体験した解決にRDFの名前と記法を付けます。前提データはそのままです。
            </p>
          } @else {
            <div class="foot">
              <ion-button fill="outline" (click)="showAction.emit()"> 正しい操作を見る </ion-button>
            </div>
          }
        </div>
      </ion-card>
    }

    @if (solved()) {
      <ion-card data-anchor="q3-section">
        <div class="card-body">
          <p class="phase third">3問目：用語で解く（ここで名前と記法）</p>
          <p class="lead">2問目で体験した解決に、名前を付けます。</p>
          <p class="concept">{{ item().concept }}</p>
          <p>
            <code class="code">{{ item().code }}</code>
          </p>
          <p>{{ item().termIntro }}</p>
          <p class="point"><b>要点：</b>{{ item().recap }}</p>
          <div class="question-box">
            <p class="question-label">問題（用語を使って解く）</p>
            <p>{{ item().q3 }}</p>
          </div>
          <div class="options">
            @for (option of item().q3Options; track option.text) {
              <app-option
                [mark]="markQ3($index)"
                [disabled]="!open()"
                (choose)="pickQ3.emit($index)"
              >
                {{ option.text }}
              </app-option>
            }
          </div>
          <app-feedback data-anchor="q3-feedback" [message]="q3Message()" />
          @if (!open()) {
            <app-lesson-final [final]="item().final" />
          }
          <div class="foot">
            @if (open()) {
              <ion-button fill="outline" (click)="showAnswer.emit()"> 答えと理由を見る </ion-button>
            } @else {
              <ion-button (click)="next.emit()">{{ nextLabel() }}</ion-button>
            }
          </div>
        </div>
      </ion-card>
    }
  `,
})
export class ItemView {
  readonly item = input.required<LessonItem>();
  readonly session = input.required<LessonSession>();
  /** 最後の項目なら、ボタンは「ステージを終える」になる */
  readonly last = input(false);

  readonly pickQ1 = output<number>();
  readonly pickAction = output<number>();
  readonly showAction = output();
  readonly pickQ3 = output<number>();
  readonly showAnswer = output();
  readonly next = output();

  readonly scroller = inject(Scroller);

  readonly answered = computed(() => this.session().q1 !== null);
  readonly acted = computed(() => this.session().q2.pick !== null);
  readonly solved = computed(() => q2Done(this.session().q2));
  readonly open = computed(() => isOpen(this.session().q3));
  readonly resultLines = computed(() => linesOf(this.item(), this.session().q2.pick));
  readonly nextLabel = computed(() => (this.last() ? 'ステージを終える →' : '次の項目へ →'));
  readonly q1Message = computed(() => q1Text(this.item(), this.session().q1));
  readonly q2Message = computed(() => actionText(this.item(), this.session().q2.pick));
  readonly q3Message = computed(() => q3Text(this.item(), this.session().q3));

  markQ1(index: number): Mark {
    return q1Mark(this.session().q1, this.item().q1Correct, index);
  }

  markAction(index: number): Mark {
    return actionMark(this.session().q2, this.item().actionCorrect, index);
  }

  markQ3(index: number): Mark {
    return q3Mark(this.session().q3, this.item().q3Correct, index);
  }

  /** 外した操作は押せなくなる。解けたら全部押せなくなる */
  actionDone(index: number): boolean {
    return this.solved() || this.session().q2.tried.includes(index);
  }

  toQ2(): void {
    this.scroller.reveal('q2-section', 'start');
  }

  toQ3(): void {
    this.scroller.reveal('q3-section', 'start');
  }
}

/** 操作する前は「いまの状態」、押した後はその操作の結果 */
function linesOf(item: LessonItem, pick: Picked): readonly string[] {
  return pick === null ? item.q2Before : item.actions[pick].result;
}
