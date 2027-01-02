import { Component, computed, signal } from '@angular/core';
import { IonButton, IonCard } from '@ionic/angular';
import {
  answerDungeonGate,
  canMoveDungeon,
  DUNGEON_NODE_NAMES,
  DungeonNode,
  dungeonNeighbors,
  dungeonPrompt,
  moveDungeon,
  startDungeon,
} from './gamify-session';

@Component({
  selector: 'app-dungeon-game',
  imports: [IonCard, IonButton],
  styleUrl: './dungeon-game.css',
  template: `
    <ion-card>
      <div class="card-body">
        <header class="game-head">
          <div>
            <p class="kicker">パターンC / 探索ローグライト</p>
            <h2>クエリダンジョン</h2>
          </div>
          <div class="status" aria-label="状態">
            <span>体力 {{ state().energy }}</span>
            <span>スコア {{ state().score }}</span>
          </div>
        </header>
        <div class="layout">
          <section class="map-wrap" aria-label="グラフの地図">
            <p class="cue">文の矢印をたどって宝箱へ。脱線すると体力を使う</p>
            <div class="map">
              <span class="edge edge-a" aria-hidden="true"></span>
              <span class="edge edge-b" aria-hidden="true"></span>
              <span class="edge edge-c" aria-hidden="true"></span>
              <span class="edge edge-d" aria-hidden="true"></span>
              <span class="edge edge-e" aria-hidden="true"></span>
              @for (node of nodes; track node) {
                <ion-button
                  [class]="nodeClass(node)"
                  [disabled]="!canMove(node)"
                  (click)="move(node)"
                >
                  {{ name(node) }}
                </ion-button>
              }
            </div>
            <div class="legend">
              @for (fact of state().log; track fact) {
                <span>{{ fact }}</span>
              } @empty {
                <span>まだ文は見えていない</span>
              }
            </div>
          </section>
          <section class="panel">
            @if (state().finished) {
              <div class="ending clear">
                <p class="big">QUEST CLEAR</p>
                <h3>宝箱を開けた！</h3>
                <p>グラフをたどる行動が、そのままクエリになった。</p>
                <ion-button (click)="restart()">もう一度探索</ion-button>
              </div>
            } @else if (state().failed) {
              <div class="ending failed">
                <p class="big">GAME OVER</p>
                <h3>体力が尽きた</h3>
                <p>根拠のない道へ進むと消耗する。次は文を読んで選ぼう。</p>
                <ion-button (click)="restart()">再挑戦</ion-button>
              </div>
            } @else {
              @if (gateOpen()) {
                <div class="gate">
                  <p class="label">門の問い</p>
                  <h3>{{ prompt.title }}</h3>
                  @for (choice of prompt.choices; track choice) {
                    <ion-button fill="outline" (click)="answerGate(choice)">{{ choice }}</ion-button>
                  }
                  <p class="hint">正解すると、カギへの道が開く</p>
                </div>
              } @else if (state().unlockedKey) {
                <div class="gate open">
                  <p class="big">UNLOCK</p>
                  <h3>カギへの道が開いた</h3>
                  <p>{{ prompt.fact }}</p>
                </div>
              } @else {
                <div class="gate">
                  <p class="label">次の一手</p>
                  <h3>つながっている場所へ進める</h3>
                  <p>いま進める場所は明るくなっている。遠回りすると体力を失う。</p>
                </div>
              }
            }
          </section>
        </div>
      </div>
    </ion-card>
  `,
})
export class DungeonGame {
  readonly state = signal(startDungeon());
  readonly nodes: readonly DungeonNode[] = ['cat', 'fish', 'home', 'person', 'key', 'chest'];
  readonly prompt = dungeonPrompt;
  readonly neighbors = computed(() => dungeonNeighbors(this.state().at));
  readonly gateOpen = computed(() => this.state().at === 'person' && !this.state().unlockedKey);

  name(node: DungeonNode): string {
    return DUNGEON_NODE_NAMES[node];
  }

  canMove(node: DungeonNode): boolean {
    return canMoveDungeon(this.state(), node);
  }

  move(node: DungeonNode): void {
    this.state.update((state) => moveDungeon(state, node));
  }

  answerGate(choice: string): void {
    this.state.update((state) => answerDungeonGate(state, choice));
  }

  restart(): void {
    this.state.set(startDungeon());
  }

  nodeClass(node: DungeonNode): string {
    const state = this.state();
    const marks = [state.at === node ? 'current' : '', state.visited.includes(node) ? 'visited' : '', this.canMove(node) ? 'open' : '', node === 'key' && !state.unlockedKey ? 'locked' : ''];
    return ['node', `node-${node}`, ...marks.filter(Boolean)].join(' ');
  }
}
