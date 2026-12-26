import { Component, computed, inject } from '@angular/core';
import { IonButton, IonCard } from '@ionic/angular';
import { Scroller } from '../../../core/browser/scroller';
import { GraphView } from '../../../shared/graph/graph-view';
import { Feedback } from '../../../shared/quiz/feedback';
import { choicesOf, fillOf, rowsOf } from '../stage1-data';
import { gateNote, mainLabel, message, numberOf, questionOf, ready, SIZE } from '../stage1-session';
import { Stage1Store } from '../stage1-store';
import { ChoiceList } from './choice-list';
import { SlotBoard } from './slot-board';
import { WordRows } from './word-rows';

/** 1問分のカード。問題の見せ方は3つの盤に任せ、ここは進め方と返事を受け持つ */
@Component({
  selector: 'app-quiz-card',
  imports: [IonCard, IonButton, GraphView, Feedback, SlotBoard, WordRows, ChoiceList],
  styleUrl: './quiz-card.css',
  template: `
    <ion-card>
      <div class="card-body">
        @if (question(); as question) {
          <div class="qhead">
            <span class="qnum">Q{{ number() }} / {{ size }}</span>
            <span class="concept">{{ question.concept }}</span>
            @if (solved()) {
              <span class="stamp">クリア</span>
            }
          </div>
          <div class="question-box">
            <p class="question-label">問題</p>
            <h2 tabindex="-1" data-anchor="q">{{ question.title }}</h2>
          </div>
          <p class="inst">{{ question.inst }}</p>
          @if (fill(); as board) {
            <app-slot-board
              [board]="board"
              [picks]="view().picks"
              [locked]="solved()"
              (choose)="store.pick($event)"
              (clear)="store.unslot($event)"
            />
          }
          @if (rows(); as board) {
            <app-word-rows
              [rows]="board.rows"
              [picks]="view().picks"
              [locked]="solved()"
              (choose)="store.pick($event)"
            />
          }
          @if (choices(); as board) {
            <app-choice-list
              [board]="board"
              [picks]="view().picks"
              [locked]="solved()"
              (choose)="store.pick($event)"
            />
          }
          @if (opened(); as reveal) {
            <div class="reveal">
              @if (reveal.cap) {
                <p class="cap">{{ reveal.cap }}</p>
              }
              @if (reveal.graph; as graph) {
                <div class="frame"><app-graph [graph]="graph" /></div>
              }
              @if (reveal.notes; as notes) {
                <div class="shapes">
                  @for (note of notes; track note.text) {
                    <span
                      ><span [class]="note.form">{{ note.sample }}</span
                      >{{ note.text }}</span
                    >
                  }
                </div>
              }
            </div>
          }
        }
        <app-feedback data-anchor="note" [message]="note()" />
        <div class="foot">
          <ion-button fill="outline" [disabled]="solved()" (click)="hint()"> ヒント </ion-button>
          <ion-button [disabled]="!canAct()" (click)="act()">
            {{ label() }}
          </ion-button>
        </div>
        <p class="gate">{{ gate() }}</p>
      </div>
    </ion-card>
  `,
})
export class QuizCard {
  readonly store = inject(Stage1Store);
  readonly scroller = inject(Scroller);
  readonly size = SIZE;
  readonly view = this.store.session;

  readonly question = computed(() => questionOf(this.view()));
  readonly board = computed(() => this.question()?.board);
  readonly number = computed(() => numberOf(this.view()));
  readonly solved = computed(() => this.view().solved);
  readonly fill = computed(() => fillOf(this.board()));
  readonly rows = computed(() => rowsOf(this.board()));
  readonly choices = computed(() => choicesOf(this.board()));
  readonly opened = computed(() => (this.solved() ? this.question()?.reveal : undefined));
  readonly note = computed(() => message(this.view()));
  readonly label = computed(() => mainLabel(this.view()));
  readonly gate = computed(() => gateNote(this.view()));
  readonly canAct = computed(() => this.solved() || ready(this.view()));

  act(): void {
    const go = this.solved() ? () => this.toNext() : () => this.check();
    go();
  }

  toNext(): void {
    this.store.next();
    this.scroller.enter('q');
  }

  check(): void {
    this.store.submit();
    this.scroller.reveal('note');
  }

  hint(): void {
    this.store.hint();
    this.scroller.reveal('note');
  }
}
