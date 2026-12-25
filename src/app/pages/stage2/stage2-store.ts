import { computed, inject, linkedSignal, Service } from '@angular/core';
import { Progress } from '../../core/progress/progress';
import { Question } from './stage2-data';
import {
  advance,
  checkpoint,
  LAST,
  lockIn,
  pickOne,
  questionAt,
  resume,
  step,
  tapWord,
  toggle,
} from './stage2-session';

/**
 * ステージ2の状態の持ち主。タブを行き来しても途中の状態は残る。
 * 保存は公開済みの版と同じく「次の問題へ」を押した時点だけ。
 * 途中で保存すると、開き直したときに的中が二重に数えられる
 */
@Service()
export class Stage2Store {
  readonly progress = inject(Progress);
  readonly origin = this.progress.originOf('s2');
  readonly session = linkedSignal(() => resume(this.origin()));

  readonly question = computed(() => questionAt(this.session()));
  readonly finished = computed(() => this.session().q === LAST);

  pick(choice: string): void {
    this.session.update((state) => pickOne(state, choice));
  }

  select(choice: string): void {
    this.session.update((state) => toggle(state, choice));
  }

  lock(): void {
    this.session.update(lockIn);
  }

  reveal(question: Question): void {
    this.session.update((state) => step(state, question));
  }

  tap(question: Question, word: string): void {
    this.session.update((state) => tapWord(state, question, word));
  }

  /** 次の問題へ。公開済みの版と同じく、ここでだけ保存する */
  next(): void {
    this.session.update(advance);
    this.progress.save('s2', checkpoint(this.session()));
  }

  restart(): void {
    this.progress.restart('s2');
  }
}
