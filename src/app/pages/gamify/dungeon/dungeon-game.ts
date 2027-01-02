import { Component, computed, signal } from '@angular/core';
import { attackDungeon, chooseDungeonReward, DUNGEON_ENEMIES, dungeonEnemy, DungeonReward, startDungeon } from './dungeon-session';
import { playGameTone } from '../shared/game-audio';

interface RewardView {
  readonly id: DungeonReward;
  readonly title: string;
  readonly copy: string;
}

const REWARDS: readonly RewardView[] = [
  { id: 'heal', title: '回復の泉', copy: 'HPを8回復する' },
  { id: 'power', title: '述語の刃', copy: '攻撃力+2' },
  { id: 'guard', title: 'IRIの盾', copy: '被ダメージ-1' },
];

@Component({
  selector: 'app-dungeon-game',
  styleUrl: './dungeon-game.css',
  template: `
    <section class="dungeon-game" [class.enemy-hit]="state().lastTone === 'hit'" [class.player-hurt]="state().lastTone === 'hurt'">
      <header class="game-head">
        <div>
          <p class="kicker">PATTERN C / CARD BATTLE</p>
          <h2>クエリダンジョン</h2>
        </div>
        <div class="score">
          <span>SCORE</span>
          <strong>{{ state().score }}</strong>
        </div>
      </header>
      <div class="progress" aria-label="ダンジョン進行">
        @for (enemy of enemies; track enemy.id) {
          <span class="floor" [class.done]="enemyIndex() > $index" [class.current]="enemyIndex() === $index"></span>
        }
      </div>
      @if (state().finished) {
        <div class="ending clear">
          <p class="big">QUEST CLEAR</p>
          <h3>壊れたクエリ竜を倒した</h3>
          <p>攻撃のたびに、主語・述語・目的語のつながりを撃ち込んだ。</p>
          <button type="button" class="retry" (click)="restart()">RETRY</button>
        </div>
      } @else if (state().failed) {
        <div class="ending failed">
          <p class="big">GAME OVER</p>
          <h3>パーティは倒れた</h3>
          <p>間違った述語は反撃を受ける。次は関係の意味で選ぼう。</p>
          <button type="button" class="retry" (click)="restart()">RETRY</button>
        </div>
      } @else if (state().rewardPending) {
        <div class="reward-screen">
          <p class="big">ENEMY DOWN</p>
          <h3>報酬を1つ選べ</h3>
          <div class="rewards">
            @for (reward of rewards; track reward.id) {
              <button type="button" class="reward" (click)="choose(reward.id)">
                <strong>{{ reward.title }}</strong>
                <span>{{ reward.copy }}</span>
              </button>
            }
          </div>
        </div>
      } @else {
        <div class="battle">
          <section class="enemy-panel" aria-label="敵">
            <div class="enemy-sprite" [class.mid]="enemyIndex() === 1" [class.boss]="enemyIndex() === 2">
              <span class="core"></span>
            </div>
            <div class="enemy-data">
              <p class="label">{{ enemy().name }}</p>
              <div class="hp-bar enemy"><span [style.width.%]="enemyHpPercent()"></span></div>
              @if (state().lastDamage > 0) {
                <span class="damage">-{{ state().lastDamage }}</span>
              }
              <span class="numbers">HP {{ state().enemyHp }} / {{ enemy().hp }}・ATK {{ enemy().attack }}</span>
            </div>
          </section>
          <section class="command" aria-label="攻撃コマンド">
            <p class="cue">スキルカードでトリプルを完成させて攻撃せよ</p>
            <div class="triple">
              <span class="term">{{ enemy().subject }}</span>
              <span class="hole">?</span>
              <span class="term object">{{ enemy().object }}</span>
            </div>
            <div class="skills">
              @for (choice of enemy().choices; track choice) {
                <button type="button" class="skill" (click)="attack(choice)">
                  <span>SKILL</span>
                  <strong>{{ choice }}</strong>
                </button>
              }
            </div>
          </section>
          <section class="player-panel" aria-label="プレイヤー">
            <div>
              <span class="label">PLAYER</span>
              <div class="hp-bar player"><span [style.width.%]="playerHpPercent()"></span></div>
              @if (state().lastTaken > 0) {
                <span class="damage taken">-{{ state().lastTaken }}</span>
              }
              <span class="numbers">HP {{ state().playerHp }} / {{ state().maxHp }}</span>
            </div>
            <div class="stats">
              <span>ATK +{{ state().power }}</span>
              <span>DEF {{ state().armor }}</span>
              <span>CHAIN ×{{ state().streak }}</span>
            </div>
          </section>
          <p class="combat-log" [class.good]="state().lastTone === 'hit'">{{ battleLog() }}</p>
        </div>
      }
    </section>
  `,
})
export class DungeonGame {
  readonly state = signal(startDungeon());
  readonly enemies = DUNGEON_ENEMIES;
  readonly rewards = REWARDS;
  readonly enemy = computed(() => dungeonEnemy(this.state()));
  readonly enemyIndex = computed(() => this.state().enemyIndex);
  readonly enemyHpPercent = computed(() => (this.state().enemyHp / this.enemy().hp) * 100);
  readonly playerHpPercent = computed(() => (this.state().playerHp / this.state().maxHp) * 100);
  readonly battleLog = computed(() => this.state().lastFact ?? '正しい関係なら連撃が伸びる。外れると反撃。');

  attack(choice: string): void {
    this.state.update((state) => attackDungeon(state, choice));
    playGameTone(this.state().lastTone === 'hit' ? 'hit' : 'miss');
  }

  choose(reward: DungeonReward): void {
    playGameTone('reward');
    this.state.update((state) => chooseDungeonReward(state, reward));
  }

  restart(): void {
    playGameTone('start');
    this.state.set(startDungeon());
  }
}
