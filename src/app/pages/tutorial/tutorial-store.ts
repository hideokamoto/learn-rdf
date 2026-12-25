import { computed, inject, linkedSignal, Service } from '@angular/core';
import { Progress } from '../../core/progress/progress';
import {
  forward,
  isSolved,
  pickOption,
  placeWord,
  resume,
  stepAt,
  TutorialState,
} from './tutorial-session';
import { TOTAL } from './tutorial-steps';

/**
 * チュートリアルの状態の持ち主。旧版と同じく、保存するのは「次へ」を押した時点だけ。
 * 保存の形は `{step: 0〜6}` で、6 はおわり画面を指す
 */
@Service()
export class TutorialStore {
  readonly progress = inject(Progress);
  readonly origin = this.progress.originOf('tut');
  readonly session = linkedSignal(() => resume(this.origin()));

  readonly step = computed(() => this.session().step);
  readonly attempt = computed(() => this.session().attempt);
  readonly current = computed(() => stepAt(this.step()));
  readonly solved = computed(() => isSolved(this.session()));
  readonly finished = computed(() => this.step() === TOTAL);

  pick(index: number): void {
    this.session.update((state: TutorialState) => pickOption(state, index));
  }

  place(index: number): void {
    this.session.update((state: TutorialState) => placeWord(state, index));
  }

  next(): void {
    this.session.update(forward);
    this.progress.save('tut', { step: this.session().step });
  }

  restart(): void {
    this.progress.restart('tut');
  }
}
