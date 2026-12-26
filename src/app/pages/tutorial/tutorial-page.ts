import { Component, computed, inject } from '@angular/core';
import { IonButton, IonCard } from '@ionic/angular';
import { Scroller } from '../../core/browser/scroller';
import { StageFrame } from '../../shared/frame/stage-frame';
import { Graph } from '../../shared/graph/graph';
import { GraphView } from '../../shared/graph/graph-view';
import { ConceptCard } from '../../shared/quiz/concept-card';
import { Feedback, FeedbackMessage } from '../../shared/quiz/feedback';
import { ChoiceStep } from './panel/choice-step';
import { FinishPanel } from './panel/finish-panel';
import { RichText } from './panel/rich-text';
import { WordStep } from './panel/word-step';
import { Attempt } from './tutorial-session';
import {
  BOARD_CAPTION,
  BOARD_EMPTY,
  END_NAME,
  FINISH_BOARD,
  GOAL_NOTE,
  GOAL_TITLE,
  LAST_LABEL,
  NEXT_LABEL,
  STEP_NAMES,
  TOTAL,
  TutorialStep,
} from './tutorial-steps';
import { TutorialStore } from './tutorial-store';

/** チュートリアル。左につながりの図、右に問題。狭い画面では図が上に来る */
@Component({
  selector: 'app-tutorial-page',
  imports: [
    IonButton,
    IonCard,
    StageFrame,
    GraphView,
    ConceptCard,
    Feedback,
    ChoiceStep,
    FinishPanel,
    RichText,
    WordStep,
  ],
  styleUrl: './tutorial-page.css',
  template: `
    <app-stage-frame stage="tut" [meter]="meter()" [finished]="store.finished()">
      <ng-container story>
        <div class="goal">
          <span class="badge" aria-hidden="true">◎</span>
          <div class="words">
            <p class="t">{{ goalTitle }}</p>
            <p class="s">{{ goalNote }}</p>
          </div>
        </div>
        <ion-card class="board">
          <div class="card-body">
            <p class="caption">{{ caption }}</p>
            @if (board(); as graph) {
              <app-graph [graph]="graph" />
            } @else {
              <p class="empty">{{ emptyNote }}</p>
            }
          </div>
        </ion-card>
      </ng-container>

      @if (store.current()) {
        <ion-card class="panel">
          <div class="card-body">
            @if (store.current(); as step) {
              <p class="kicker">やってみよう</p>
              <h2 data-anchor="title" tabindex="-1">{{ step.title }}</h2>
              @for (block of step.blocks; track $index) {
                <p [class]="block.kind" [class.question-box]="block.kind === 'question'">
                  <app-rich [parts]="block.parts" />
                </p>
              }
              @if (step.build; as build) {
                <app-word-step [task]="build" [attempt]="store.attempt()" (place)="place($event)" />
              } @else {
                <app-choice-step
                  [options]="step.options"
                  [attempt]="store.attempt()"
                  [solved]="store.solved()"
                  (pick)="pick($event)"
                />
              }
              <app-feedback [message]="hint()" />
              @if (store.solved()) {
                <app-concept-card data-anchor="reveal" [term]="step.reveal.term">
                  <p><app-rich [parts]="step.reveal.body" /></p>
                  <p class="map">{{ step.reveal.map }}</p>
                </app-concept-card>
                <div class="foot">
                  <ion-button (click)="next()">{{ nextLabel() }}</ion-button>
                </div>
              }
            }
          </div>
        </ion-card>
      } @else {
        <app-finish-panel (again)="restart()" />
      }
    </app-stage-frame>
  `,
})
export class TutorialPage {
  readonly store = inject(TutorialStore);
  readonly scroller = inject(Scroller);

  readonly goalTitle = GOAL_TITLE;
  readonly goalNote = GOAL_NOTE;
  readonly caption = BOARD_CAPTION;
  readonly emptyNote = BOARD_EMPTY;

  readonly meter = computed(() => ({
    label: `ステップ ${Math.min(this.store.step() + 1, TOTAL)} / ${TOTAL}`,
    detail: STEP_NAMES[this.store.step()] ?? END_NAME,
    done: this.store.step(),
    total: TOTAL,
  }));
  readonly hint = computed(() => hintOf(this.store.attempt().hint));
  readonly nextLabel = computed(() => (this.store.step() === TOTAL - 1 ? LAST_LABEL : NEXT_LABEL));
  readonly board = computed(() =>
    boardOf(this.store.current(), this.store.attempt(), this.store.solved()),
  );

  pick(index: number): void {
    this.store.pick(index);
    this.scroller.reveal('reveal');
  }

  place(index: number): void {
    this.store.place(index);
    this.scroller.reveal('reveal');
  }

  next(): void {
    this.store.next();
    this.scroller.enter('title');
  }

  restart(): void {
    this.store.restart();
    this.scroller.enter('title');
  }
}

function hintOf(hint: string): FeedbackMessage | null {
  return hint ? { tone: 'hint', lines: [hint] } : null;
}

function boardOf(step: TutorialStep | null, attempt: Attempt, solved: boolean): Graph | null {
  const { missed } = attempt;
  return step === null ? FINISH_BOARD : stepBoard(step, missed, solved);
}

/** 外した選択肢にも図があれば、最後に押したものを見せる */
function stepBoard(step: TutorialStep, missed: readonly number[], solved: boolean): Graph | null {
  const { solvedBoard, board, options } = step;
  const shown = missed.map((index) => options[index]?.board).filter((graph) => graph != null);
  return solved ? solvedBoard : (shown[shown.length - 1] ?? board);
}
