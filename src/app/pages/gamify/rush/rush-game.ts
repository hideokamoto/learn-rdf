import { Component, computed, effect, input, OnDestroy, signal } from '@angular/core';
import { answerRush, RUSH_QUESTIONS, rushFever, rushPrompt, rushRank, RushTone, startRush, timeoutRush } from './rush-session';
import { playGameTone } from '../shared/game-audio';

const JUDGEMENT: Readonly<Record<RushTone, string>> = {
  none: 'READY',
  ok: 'PERFECT!',
  ng: 'MISS',
  timeout: 'TIME UP',
};

@Component({
  selector: 'app-rush-game',
  styleUrl: './rush-game.css',
  template: `
    <section class="rush-game" [class.fever]="fever()" [class.hit]="state().lastTone === 'ok'" [class.miss]="isMiss()">
      <header class="game-head">
        <div>
          <p class="kicker">PATTERN A / REACTION</p>
          <h2>トリプルラッシュ</h2>
        </div>
        <div class="score" aria-label="スコア">
          <span>SCORE</span>
          <strong>{{ state().score }}</strong>
        </div>
      </header>
      <div class="hud" aria-label="ゲーム状態">
        <div class="lives" aria-label="残りライフ">
          @for (heart of hearts; track heart) {
            <span class="life" [class.empty]="heart >= state().lives"></span>
          }
        </div>
        <div class="combo">
          <span>COMBO</span>
          <strong>×{{ state().combo }}</strong>
        </div>
        <span class="progress">{{ state().index }} / {{ total }}</span>
      </div>
      @if (!started()) {
        <div class="start-screen">
          <p class="rank">READY</p>
          <h3>8問・制限2.6秒・ライフ3</h3>
          <p>正しい述語だけを叩け。3連続でFEVER。進むほど速くなる。</p>
          <button type="button" class="retry" (click)="start()">START</button>
        </div>
      } @else if (prompt(); as question) {
        <div class="arena">
          <div class="timer" aria-label="残り時間">
            <span [style.width.%]="timeLeft()"></span>
          </div>
          <p class="cue">{{ fever() ? 'FEVER! ボーナス倍増' : '制限時間内に正しい述語を叩け' }}</p>
          <div class="triple" aria-label="完成させるトリプル">
            <span class="term noun">{{ question.subject }}</span>
            <span class="hole">?</span>
            <span class="term object">{{ question.object }}</span>
          </div>
          <div class="choices" aria-label="述語の選択肢">
            @for (choice of question.choices; track choice) {
              <button type="button" class="gate" (click)="answer(choice)">{{ choice }}</button>
            }
          </div>
          <div class="judge" [class.hot]="state().lastTone === 'ok'">{{ judgement() }}</div>
          <p class="lesson">{{ question.lesson }}</p>
        </div>
      } @else {
        <div class="result">
          <p class="rank">{{ rank() }}</p>
          <h3>{{ state().lives > 0 ? 'STAGE CLEAR' : 'GAME OVER' }}</h3>
          <p>正解 {{ state().hits }} / {{ total }}・最高コンボ ×{{ state().bestCombo }}</p>
          <p class="lesson">反射の連打に、主語・述語・目的語の語順を乗せる案です。</p>
          <button type="button" class="retry" (click)="restart()">RETRY</button>
        </div>
      }
    </section>
  `,
})
export class RushGame implements OnDestroy {
  readonly active = input(true);
  readonly state = signal(startRush());
  readonly started = signal(false);
  readonly timeLeft = signal(100);
  readonly total = RUSH_QUESTIONS.length;
  readonly hearts = [0, 1, 2];
  readonly prompt = computed(() => rushPrompt(this.state()));
  readonly fever = computed(() => rushFever(this.state()));
  readonly rank = computed(() => rushRank(this.state()));
  readonly judgement = computed(() => (this.state().lastTone === 'ok' ? `PERFECT! +${this.state().lastGain}` : JUDGEMENT[this.state().lastTone]));
  readonly isMiss = computed(() => this.state().lastTone === 'ng' || this.state().lastTone === 'timeout');
  turnMs = 2600;
  deadline = 0;
  timer = 0;
  pausedRemaining = 0;

  constructor() {
    effect(() => this.pauseIfInactive(this.active()));
    effect(() => this.resumeIfActive(this.active(), this.started(), this.state().finished));
  }

  pauseIfInactive(active: boolean): void {
    if (!active) { this.capturePause(); }
  }

  capturePause(): void {
    this.pausedRemaining = Math.max(0, this.deadline - Date.now());
    this.stopTimer();
  }

  resumeIfActive(active: boolean, started: boolean, finished: boolean): void {
    if (active && started && !finished) { this.resumeTurn(); }
  }

  resumeTurn(): void {
    const remaining = this.pausedRemaining;
    this.pausedRemaining = 0;
    this.startTurn(remaining);
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  start(): void {
    playGameTone('start');
    this.started.set(true);
    this.restart();
  }

  answer(choice: string): void {
    const bonus = this.timeLeft() * 1.5;
    this.state.update((state) => answerRush(state, choice, bonus));
    playGameTone(this.state().lastTone === 'ok' ? 'hit' : 'miss');
    this.advance();
  }

  restart(): void {
    this.state.set(startRush());
    this.startTurn();
  }

  tick(): void {
    const remaining = this.deadline - Date.now();
    this.timeLeft.set(Math.max(0, Math.ceil((remaining / this.turnMs) * 100)));
    this.finishIfExpired(remaining);
  }

  finishIfExpired(remaining: number): void {
    if (remaining <= 0) { this.expire(); }
  }

  expire(): void {
    this.state.update(timeoutRush);
    playGameTone('miss');
    this.advance();
  }

  advance(): void {
    this.stopTimer();
    this.restartIfPlaying();
  }

  restartIfPlaying(): void {
    if (!this.state().finished) { this.startTurn(); }
  }

  startTurn(remaining = 0): void {
    this.stopTimer();
    const timeLeft = this.openTurn(remaining);
    this.deadline = Date.now() + timeLeft;
    this.timeLeft.set(Math.ceil((timeLeft / this.turnMs) * 100));
    this.timer = window.setInterval(() => this.tick(), 100);
  }

  openTurn(remaining: number): number {
    this.turnMs = Math.max(1800, 2600 - this.state().index * 100);
    return remaining > 0 ? remaining : this.turnMs;
  }

  stopTimer(): void {
    window.clearInterval(this.timer);
    this.timer = 0;
  }
}
