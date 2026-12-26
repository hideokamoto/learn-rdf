import { Component, computed, inject, input } from '@angular/core';
import { Scroller } from '../../core/browser/scroller';
import { Progress } from '../../core/progress/progress';
import { StageInfo, stageOf } from '../../core/stages';
import { StageFrame } from '../../shared/frame/stage-frame';
import { INTROS, LESSONS } from './content/lesson-content';
import { StageKey } from '../../core/progress/stage-key';
import { LessonKey } from './lesson-key';
import { isOpen, LessonSession, q2Done } from './lesson-session';
import { ProgressView } from '../../shared/progress/progress-meter';
import { LessonStore } from './lesson-store';
import { DoneView } from './view/done-view';
import { ItemPremise } from './view/premise/item-premise';
import { ItemView } from './view/item-view';
import { LessonToolbar } from './view/lesson-toolbar';
import { PrimerNote } from './view/primer-note';

/** ステージ3と4。教材の中身だけが違い、進み方は同じ */
@Component({
  selector: 'app-lesson-page',
  imports: [StageFrame, LessonToolbar, PrimerNote, ItemPremise, ItemView, DoneView],
  styleUrl: './lesson-page.css',
  template: `
    <app-stage-frame [stage]="stage()" [meter]="meter()" [finished]="session().finished">
      @if (!session().finished) {
        <app-lesson-toolbar stageAction />
      }
      <ng-container story>
        <p class="lead">{{ intro() }}</p>
        <app-primer-note />
        @if (!session().finished) {
          <app-item-premise [item]="item()" />
        }
      </ng-container>
      @if (session().finished) {
        <app-lesson-done
          [stage]="info()"
          [session]="session()"
          [items]="items()"
          [other]="other()"
          (restart)="restart()"
        />
      } @else {
        <app-lesson-item
          [item]="item()"
          [session]="session()"
          [last]="last()"
          (pickQ1)="pickQ1($event)"
          (pickAction)="pickAction($event)"
          (showAction)="showAction()"
          (pickQ3)="pickQ3($event)"
          (showAnswer)="showAnswer()"
          (next)="next()"
        />
      }
    </app-stage-frame>
  `,
})
export class LessonPage {
  /** ルート定義の data から入る */
  readonly stage = input.required<LessonKey>();
  readonly store = inject(LessonStore);
  readonly scroller = inject(Scroller);
  readonly progress = inject(Progress);

  readonly session = computed(() => this.store.sessionOf(this.stage())());
  readonly intro = computed(() => INTROS[this.stage()]);
  readonly items = computed(() => LESSONS[this.stage()]);
  readonly item = computed(() => this.items()[this.session().step]);
  readonly info = computed(() => stageOf(this.stage()));
  readonly last = computed(() => this.session().step >= this.items().length - 1);
  readonly meter = computed(() => meterOf(this.session(), this.items().length));
  readonly other = computed(() => otherStage(this.stage(), this.progress.isDone('s3')));

  pickQ1(index: number): void {
    this.store.pickQ1(this.stage(), index);
    this.scroller.reveal('q1-feedback', 'nearest');
  }

  pickAction(index: number): void {
    this.store.pickAction(this.stage(), index);
    this.scroller.reveal('q2-result', 'nearest');
  }

  showAction(): void {
    this.store.showAction(this.stage());
    this.scroller.reveal('q2-result', 'nearest');
  }

  pickQ3(index: number): void {
    this.store.pickQ3(this.stage(), index);
    this.afterQ3();
  }

  showAnswer(): void {
    this.store.showAnswer(this.stage());
    this.afterQ3();
  }

  /** 決着したときだけ、解説が見える位置まで動かす（旧版と同じ） */
  afterQ3(): void {
    if (!isOpen(this.session().q3)) {
      this.scroller.reveal('q3-feedback', 'start');
    }
  }

  next(): void {
    this.store.next(this.stage());
    this.scroller.enter('item-title');
  }

  restart(): void {
    this.store.restart(this.stage());
    this.scroller.enter('item-title');
  }
}

function meterOf(session: LessonSession, total: number): ProgressView {
  const label = itemLabel(session, total);
  const detail = `問 ${questionNumber(session)} / 3`;
  return { label, detail, done: doneCount(session, total), total };
}

function itemLabel({ step }: LessonSession, total: number): string {
  return `項目 ${step + 1} / ${total}`;
}

function doneCount({ finished, step }: LessonSession, total: number): number {
  return finished ? total : step;
}

function questionNumber({ q1, q2 }: LessonSession): number {
  return q1 === null ? 1 : afterFirst(q2Done(q2));
}

function afterFirst(secondDone: boolean): number {
  return secondDone ? 3 : 2;
}

const OTHER: Readonly<Record<LessonKey, StageKey>> = { s3: 's4', s4: 's3' };

/** もう片方のステージ。ステージ4では、ステージ3がクリア済みなら案内しない */
function otherStage(key: LessonKey, s3Done: boolean): StageInfo | undefined {
  const hidden = key === 's4' && s3Done;
  return hidden ? undefined : stageOf(OTHER[key]);
}
