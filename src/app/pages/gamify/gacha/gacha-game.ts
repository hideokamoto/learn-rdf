import { Component, computed, OnDestroy, OnInit, signal } from '@angular/core';
import {
  buyGachaTicket,
  completedGachaSets,
  GACHA_CARDS,
  GACHA_SET_NAMES,
  GACHA_SETS,
  gachaCardOf,
  gachaLevel,
  pullGacha,
  rechargeGachaTicket,
  setCompleted,
  startGacha,
} from './gacha-session';
import { playGameTone } from '../shared/game-audio';

type GachaPhase = 'idle' | 'pulling' | 'revealed';
const SET_IDS = Object.keys(GACHA_SETS);

@Component({
  selector: 'app-gacha-game',
  styleUrl: './gacha-game.css',
  template: `
    <section class="gacha-game" [class.pulling]="phase() === 'pulling'">
      <header class="game-head">
        <div>
          <p class="kicker">PATTERN B / VARIABLE REWARD</p>
          <h2>グラフ図鑑ガチャ</h2>
        </div>
        <div class="wallet" aria-label="所持品">
          <span>TICKET {{ state().tickets }}</span>
          <span>LV {{ level() }}</span>
        </div>
      </header>
      <div class="machine-layout">
        <section class="machine" aria-label="ガチャマシン">
          <div class="glass">
            <span class="capsule cap-a"></span>
            <span class="capsule cap-b"></span>
            <span class="capsule cap-c"></span>
            <span class="capsule cap-d"></span>
          </div>
          <div class="chute">
            <span class="drop"></span>
          </div>
          <p class="pity">SR確定まで {{ pityIn() }} 回</p>
          @if (state().tickets < 3) {
            <p class="pity">NEXT TICKET {{ chargeIn() }}s</p>
          }
          <button type="button" class="pull" [disabled]="!canPull()" (click)="pull()">
            <strong>{{ phase() === 'pulling' ? 'OPENING' : 'PULL' }}</strong>
            <span>1 TICKET</span>
          </button>
        </section>
        <section class="reveal-zone" aria-live="polite">
          @if (lastCard(); as card) {
            <article class="reveal" [class.rare]="card.rarity === 'R'" [class.sr]="card.rarity === 'SR'">
              <p class="rarity">{{ card.rarity }}</p>
              <h3>{{ card.name }}</h3>
              <p>{{ card.text }}</p>
              <p class="bonus">{{ state().lastDuplicate ? '重複変換 XP+50' : 'NEW CARD XP+25' }}</p>
            </article>
          } @else {
            <div class="first-pull">
              <p class="big">7 TICKETS</p>
              <p>何が出るか分からない報酬で図鑑を埋める。セット完成でXPが跳ねる。</p>
            </div>
          }
        </section>
      </div>
      <div class="economy" aria-label="XPとチケット交換">
        <div class="xp-meter">
          <span>XP {{ state().xp }}</span>
          <div class="xp-bar"><span [style.width.%]="xpProgress()"></span></div>
        </div>
        <button type="button" class="buy" [disabled]="state().xp < 100" (click)="buy()">100XPでTICKET交換</button>
      </div>
      <section class="sets" aria-label="セット図鑑">
        @for (set of sets; track set) {
          <article class="set" [class.complete]="setDone(set)">
            <header>
              <h3>{{ setName(set) }}</h3>
              <span>{{ setProgress(set) }} / 3</span>
            </header>
            <div class="slots">
              @for (card of cardsInSet(set); track card.id) {
                <div class="slot" [class.owned]="owned(card.id)" [class.sr]="card.rarity === 'SR'">
                  <span>{{ card.rarity }}</span>
                  <strong>{{ owned(card.id) ? card.name : '？？？' }}</strong>
                </div>
              }
            </div>
          </article>
        }
      </section>
    </section>
  `,
})
export class GachaGame implements OnInit, OnDestroy {
  readonly state = signal(startGacha());
  readonly phase = signal<GachaPhase>('idle');
  readonly sets = SET_IDS;
  readonly level = computed(() => gachaLevel(this.state()));
  readonly lastCard = computed(() => gachaCardOf(this.state()));
  readonly xpProgress = computed(() => this.state().xp % 100);
  readonly pityIn = computed(() => 5 - (this.state().pulls % 5));
  readonly canPull = computed(() => this.state().tickets > 0 && this.phase() !== 'pulling');
  readonly chargeIn = signal(10);
  timer = 0;
  chargeTimer = 0;

  ngOnInit(): void {
    this.chargeTimer = window.setInterval(() => this.chargeTick(), 1000);
  }

  ngOnDestroy(): void {
    window.clearTimeout(this.timer);
    window.clearInterval(this.chargeTimer);
  }

  chargeTick(): void {
    const remaining = this.chargeIn() - 1;
    this.chargeIn.set(remaining);
    this.rechargeIfDue(remaining);
  }

  rechargeIfDue(remaining: number): void {
    if (remaining <= 0) { this.recharge(); }
  }

  recharge(): void {
    this.state.update(rechargeGachaTicket);
    this.chargeIn.set(10);
  }

  pull(): void {
    this.startPullIfReady();
  }

  startPullIfReady(): void {
    if (this.canPull()) { this.startPull(); }
  }

  startPull(): void {
    playGameTone('pull');
    this.phase.set('pulling');
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.reveal(), 720);
  }

  reveal(): void {
    this.state.update((state) => pullGacha(state, Math.random(), Math.random()));
    playGameTone('reward');
    this.phase.set('revealed');
  }

  buy(): void {
    playGameTone('hit');
    this.state.update(buyGachaTicket);
  }

  owned(id: string): boolean {
    return this.state().collection.includes(id);
  }

  setDone(set: string): boolean {
    return setCompleted(this.state().collection, set);
  }

  setProgress(set: string): number {
    return GACHA_SETS[set].filter((id) => this.owned(id)).length;
  }

  setName(set: string): string {
    return GACHA_SET_NAMES[set];
  }

  cardsInSet(set: string) {
    return GACHA_CARDS.filter((card) => card.set === set);
  }

  completeCount(): number {
    return completedGachaSets(this.state()).length;
  }
}
