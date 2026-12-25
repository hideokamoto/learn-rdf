import { inject, linkedSignal, Service, Signal, WritableSignal } from '@angular/core';
import { Progress } from '../../core/progress/progress';
import { Checkpoint } from '../../core/progress/progress-record';
import { LESSONS } from './content/lesson-content';
import { LessonItem } from './content/lesson-item';
import { LessonKey } from './lesson-key';
import {
  answerQ1,
  answerQ3,
  checkpointOf,
  LessonSession,
  nextItem,
  resume,
  revealQ3,
  tryAction,
} from './lesson-session';

/** ステージ1つぶんの持ち場。origin が変わると session は作り直される */
export interface LessonTrack {
  readonly origin: Signal<Checkpoint>;
  readonly session: WritableSignal<LessonSession>;
}

/**
 * ステージ3と4の途中の状態。タブを行き来しても消えないよう、2つぶんをここに置く。
 * 保存は旧版と同じく「次の項目へ」「ステージを終える」の時点だけ
 */
@Service()
export class LessonStore {
  readonly progress = inject(Progress);
  readonly tracks: Readonly<Record<LessonKey, LessonTrack>> = {
    s3: this.track('s3'),
    s4: this.track('s4'),
  };

  track(key: LessonKey): LessonTrack {
    const origin = this.progress.originOf(key);
    const count = LESSONS[key].length;
    return { origin, session: linkedSignal(() => resume(origin(), count)) };
  }

  sessionOf(key: LessonKey): Signal<LessonSession> {
    return this.tracks[key].session;
  }

  itemAt(key: LessonKey): LessonItem {
    const items = LESSONS[key];
    return items[this.tracks[key].session().step];
  }

  pickQ1(key: LessonKey, index: number): void {
    const correct = this.itemAt(key).q1Correct;
    this.tracks[key].session.update((session) => answerQ1(session, correct, index));
  }

  pickAction(key: LessonKey, index: number): void {
    const correct = this.itemAt(key).actionCorrect;
    this.tracks[key].session.update((session) => tryAction(session, correct, index));
  }

  /** 「正しい操作を見る」は、正しい操作を押したのと同じ */
  showAction(key: LessonKey): void {
    this.pickAction(key, this.itemAt(key).actionCorrect);
  }

  pickQ3(key: LessonKey, index: number): void {
    const correct = this.itemAt(key).q3Correct;
    this.tracks[key].session.update((session) => answerQ3(session, correct, index));
  }

  showAnswer(key: LessonKey): void {
    this.tracks[key].session.update(revealQ3);
  }

  next(key: LessonKey): void {
    const count = LESSONS[key].length;
    this.tracks[key].session.update((session) => nextItem(session, count));
    this.save(key);
  }

  save(key: LessonKey): void {
    this.progress.save(key, checkpointOf(this.tracks[key].session()));
  }

  restart(key: LessonKey): void {
    this.progress.restart(key);
  }
}
