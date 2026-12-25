import { Component, computed, inject, input } from '@angular/core';
import { IonButton, IonCard } from '@ionic/angular';
import { Scroller } from '../../../core/browser/scroller';
import { ConceptCard } from '../../../shared/quiz/concept-card';
import { Feedback, FeedbackMessage } from '../../../shared/quiz/feedback';
import { Mark, Option } from '../../../shared/quiz/option';
import { WordButton } from '../../../shared/quiz/word-button';
import {
  LOCK_LABEL,
  LOCKED_LABEL,
  PREDICT_TITLE,
  Question,
  VERDICT,
  Word,
  WordOrder,
} from '../stage2-data';
import {
  bumpsFor,
  canLock,
  doneCount,
  isHit,
  isPicked,
  isLocked,
  isSettled,
  markOf,
  placed,
  wrongWord,
} from '../stage2-session';
import { Stage2Store } from '../stage2-store';
import { Chain, Spot, thing } from '../stage2-text';
import { ChainView } from './chain-view';
import { ProseView } from './prose-view';

/** 1問分。予想を固定する → 実際に動かす → 結果と用語、の順に出す */
@Component({
  selector: 'app-question-card',
  imports: [IonCard, IonButton, ProseView, ChainView, Option, WordButton, Feedback, ConceptCard],
  styleUrl: './question-card.css',
  template: `
    <ion-card>
      <div class="card-body">
        <p class="step">{{ question().step }}</p>
        <h2 tabindex="-1" data-anchor="heading">{{ question().title }}</h2>
        <app-prose [blocks]="question().intro" />
        @if (question().ask; as ask) {
          <p class="ask">
            <span class="label">{{ ask.label }}</span>
            {{ ask.text }}
          </p>
        }

        <section class="phase">
          <p class="phase-title"><span class="pn">1</span>{{ predictTitle }}</p>
          @if (predict().lead; as lead) {
            <p class="phase-lead">{{ lead }}</p>
          }
          @if (predict().kind === 'one') {
            <div class="options">
              @for (choice of predict().choices; track choice) {
                <app-option [mark]="mark(choice)" [disabled]="locked()" (choose)="pick(choice)">
                  {{ choice }}
                  @if (picked(choice)) {
                    <span class="mine">あなたの予想</span>
                  }
                </app-option>
              }
            </div>
          }
          @if (predict().kind === 'many') {
            <div class="words">
              @for (choice of predict().choices; track choice) {
                <app-word-button
                  [toggle]="true"
                  [mark]="mark(choice)"
                  [disabled]="locked()"
                  (choose)="select(choice)"
                >
                  {{ choice }}
                </app-word-button>
              }
            </div>
            <ion-button expand="block" shape="round" [disabled]="!lockable()" (click)="lock()">
              {{ locked() ? lockedLabel : lockLabel }}
            </ion-button>
          }
        </section>

        @if (locked()) {
          <section class="phase" data-anchor="act">
            <p class="phase-title"><span class="pn">2</span>{{ act().title }}</p>
            @if (act().lead; as lead) {
              <p class="phase-lead">{{ lead }}</p>
            }
            @if (act().steps; as steps) {
              @for (step of steps; track step.button) {
                @if (shown($index)) {
                  <div class="revealed" [attr.data-anchor]="anchor($index)">
                    <app-prose [blocks]="step.shows" />
                  </div>
                }
                @if (current($index)) {
                  <ion-button expand="block" shape="round" (click)="reveal()">
                    {{ step.button }}
                  </ion-button>
                }
              }
            }
            @if (act().order; as order) {
              <app-chain class="trail" data-anchor="latest" [chain]="walked()" />
              @if (empty()) {
                <p class="phase-lead">{{ order.empty }}</p>
              }
              <div class="words">
                @for (word of order.words; track word.value) {
                  <app-word-button
                    [disabled]="used(word)"
                    [shakes]="shakes(word)"
                    (choose)="tap(word)"
                  >
                    {{ word.label }}
                  </app-word-button>
                }
              </div>
              <app-feedback [message]="hint()" />
            }
          </section>
        }

        @if (settled()) {
          <section class="phase" data-anchor="result">
            <app-feedback [message]="verdict()" />
            <app-prose [blocks]="question().result" />
            <app-concept-card [term]="question().concept.term">
              @for (text of question().concept.notes; track text) {
                <p>{{ text }}</p>
              }
            </app-concept-card>
            <ion-button expand="block" shape="round" color="success" (click)="next()">
              {{ question().next }}
            </ion-button>
          </section>
        }
      </div>
    </ion-card>
  `,
})
export class QuestionCard {
  readonly question = input.required<Question>();
  readonly store = inject(Stage2Store);
  readonly scroller = inject(Scroller);

  readonly predictTitle = PREDICT_TITLE;
  readonly lockLabel = LOCK_LABEL;
  readonly lockedLabel = LOCKED_LABEL;

  readonly predict = computed(() => this.question().predict);
  readonly act = computed(() => this.question().act);
  readonly done = computed(() => doneCount(this.store.session()));
  readonly locked = computed(() => isLocked(this.store.session()));
  readonly settled = computed(() => isSettled(this.store.session(), this.question()));
  readonly lockable = computed(() => canLock(this.store.session()));
  readonly hint = computed(() => hintFor(this.act().order, wrongWord(this.store.session())));
  readonly verdict = computed(() => verdictFor(isHit(this.store.session(), this.question())));
  readonly taken = computed(() => placed(this.question(), this.store.session()));
  readonly walked = computed(() => walkedChain(this.act().order?.start, this.taken()));
  readonly empty = computed(() => this.walked().spots.length === 0);

  mark(choice: string): Mark {
    return markOf(this.store.session(), this.question(), choice);
  }

  picked(choice: string): boolean {
    return isPicked(this.store.session(), choice);
  }

  shown(index: number): boolean {
    return index < this.done();
  }

  current(index: number): boolean {
    return index === this.done();
  }

  /** いちばん新しく出た塊だけに印を付け、そこまで画面を送る */
  anchor(index: number): string {
    return this.current(index + 1) ? LATEST : '';
  }

  used(word: Word): boolean {
    return this.settled() || this.taken().includes(word.value);
  }

  shakes(word: Word): number {
    return bumpsFor(this.store.session(), word.value);
  }

  pick(choice: string): void {
    this.store.pick(choice);
    this.scroller.reveal('act');
  }

  select(choice: string): void {
    this.store.select(choice);
  }

  lock(): void {
    this.store.lock();
    this.scroller.reveal('act');
  }

  reveal(): void {
    this.store.reveal(this.question());
    this.follow();
  }

  tap(word: Word): void {
    this.store.tap(this.question(), word.value);
    this.follow();
  }

  next(): void {
    this.store.next();
    this.scroller.enter('heading');
  }

  follow(): void {
    this.scroller.reveal(this.settled() ? 'result' : LATEST);
  }
}

const LATEST = 'latest';

const ARROW = '→';

const NO_SPOTS: readonly Spot[] = [];

function verdictFor(hit: boolean): FeedbackMessage {
  return hit ? { tone: 'ok', lines: [VERDICT.hit] } : { tone: 'hint', lines: [VERDICT.miss] };
}

function hintFor(order: WordOrder | undefined, wrong: string): FeedbackMessage | null {
  return order && wrong ? { tone: 'hint', lines: [order.hint] } : null;
}

/** 最初から置いてある点に、並べ終えた言葉をつなぐ */
function walkedChain(start: readonly Spot[] | undefined, taken: readonly string[]): Chain {
  const spots = [...(start ?? NO_SPOTS), ...taken.map(thing)];
  return { spots, links: spots.slice(1).map(() => ARROW), joint: 'arrow' };
}
