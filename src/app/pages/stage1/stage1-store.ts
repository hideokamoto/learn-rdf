import { inject, linkedSignal, Service } from '@angular/core';
import { Progress } from '../../core/progress/progress';
import {
  checkpoint,
  hint as takeHint,
  next as goNext,
  pick as pickWord,
  resume,
  submit as check,
  unslot as emptySlot,
} from './stage1-session';

/**
 * ステージ1の状態。操作のたびに次の状態を作り、
 * 旧版と同じ時点（正解・間違い・ヒント）で進み具合を保存する
 */
@Service()
export class Stage1Store {
  readonly progress = inject(Progress);
  readonly origin = this.progress.originOf('s1');
  readonly session = linkedSignal(() => resume(this.origin()));

  pick(word: string): void {
    this.session.update((state) => pickWord(state, word));
  }

  unslot(index: number): void {
    this.session.update((state) => emptySlot(state, index));
  }

  hint(): void {
    this.session.update(takeHint);
    this.save();
  }

  submit(): void {
    this.session.update(check);
    this.save();
  }

  next(): void {
    this.session.update(goNext);
  }

  restart(): void {
    this.progress.restart('s1');
  }

  save(): void {
    this.progress.save('s1', checkpoint(this.session()));
  }
}
