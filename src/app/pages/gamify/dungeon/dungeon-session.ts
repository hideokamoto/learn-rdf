export type DungeonReward = 'heal' | 'power' | 'guard';
export type DungeonTone = 'none' | 'hit' | 'hurt';

export interface DungeonEnemy {
  readonly id: string;
  readonly name: string;
  readonly hp: number;
  readonly attack: number;
  readonly subject: string;
  readonly object: string;
  readonly answer: string;
  readonly choices: readonly string[];
  readonly fact: string;
}

export const DUNGEON_ENEMIES: readonly DungeonEnemy[] = [
  { id: 'slime', name: '空白ノードスライム', hp: 14, attack: 3, subject: 'ミケ', object: 'ねずみ', answer: '追いかける', choices: ['追いかける', '印刷する', '返信する'], fact: '正しい述語が当たれば、2つのノードが一本の文になる' },
  { id: 'golem', name: '行き止まりゴーレム', hp: 18, attack: 4, subject: '京都', object: '日本', answer: '含まれる', choices: ['変換する', '含まれる', '削除する'], fact: '地名どうしも関係の矢印でつながる' },
  { id: 'dragon', name: '壊れたクエリ竜', hp: 24, attack: 5, subject: 'ねこ', object: '動物', answer: '種類', choices: ['音量', '価格', '種類'], fact: '分類もトリプル。サブクラスの推論につながる' },
];

export interface DungeonState {
  readonly playerHp: number;
  readonly maxHp: number;
  readonly enemyIndex: number;
  readonly enemyHp: number;
  readonly power: number;
  readonly armor: number;
  readonly streak: number;
  readonly score: number;
  readonly rewardPending: boolean;
  readonly finished: boolean;
  readonly failed: boolean;
  readonly lastTone: DungeonTone;
  readonly lastFact: string | null;
  readonly lastDamage: number;
  readonly lastTaken: number;
}

export function startDungeon(): DungeonState {
  return { playerHp: 30, maxHp: 30, enemyIndex: 0, enemyHp: DUNGEON_ENEMIES[0].hp, power: 0, armor: 0, streak: 0, score: 0, rewardPending: false, finished: false, failed: false, lastTone: 'none', lastFact: null, lastDamage: 0, lastTaken: 0 };
}

export function dungeonEnemy(state: DungeonState): DungeonEnemy {
  return DUNGEON_ENEMIES[state.enemyIndex];
}

export function attackDungeon(state: DungeonState, choice: string): DungeonState {
  return dungeonActive(state) ? judgeAttack(state, dungeonEnemy(state), choice) : state;
}

export function chooseDungeonReward(state: DungeonState, reward: DungeonReward): DungeonState {
  return rewardPending(state) ? applyReward(state, reward) : state;
}

function rewardPending(state: DungeonState): boolean {
  return state.rewardPending;
}

function dungeonActive(state: DungeonState): boolean {
  return !state.finished && !state.failed && !state.rewardPending;
}

function judgeAttack(state: DungeonState, enemy: DungeonEnemy, choice: string): DungeonState {
  return choice === enemy.answer ? hitEnemy(state, enemy.fact) : hurtPlayer(state, enemy.attack);
}

function hitEnemy(state: DungeonState, fact: string): DungeonState {
  const damage = 6 + state.power + Math.min(state.streak, 3);
  const enemyHp = state.enemyHp - damage;
  const hit: DungeonState = { ...state, enemyHp, streak: state.streak + 1, score: state.score + damage * 10, lastTone: 'hit', lastFact: fact, lastDamage: damage, lastTaken: 0 };
  return enemyHp <= 0 ? defeatEnemy(hit) : hit;
}

function defeatEnemy(state: DungeonState): DungeonState {
  return finalEnemy(state) ? clearDungeon(state) : { ...state, rewardPending: true };
}

function finalEnemy(state: DungeonState): boolean {
  return state.enemyIndex === DUNGEON_ENEMIES.length - 1;
}

function clearDungeon(state: DungeonState): DungeonState {
  return { ...state, finished: true, score: state.score + 500 };
}

function hurtPlayer(state: DungeonState, attack: number): DungeonState {
  const taken = Math.max(1, attack - state.armor);
  const playerHp = state.playerHp - taken;
  return { ...state, playerHp, streak: 0, failed: playerHp <= 0, lastTone: 'hurt', lastFact: null, lastDamage: 0, lastTaken: taken };
}

function applyReward(state: DungeonState, reward: DungeonReward): DungeonState {
  const boosted = rewardState(state, reward);
  const enemyIndex = nextEnemyIndex(state);
  return { ...boosted, enemyIndex, enemyHp: DUNGEON_ENEMIES[enemyIndex].hp, rewardPending: false, lastTone: 'none', lastFact: null, lastDamage: 0, lastTaken: 0 };
}

function nextEnemyIndex(state: DungeonState): number {
  return state.enemyIndex + 1;
}

function rewardState(state: DungeonState, reward: DungeonReward): DungeonState {
  return reward === 'heal' ? healReward(state) : equipmentReward(state, reward);
}

function healReward(state: DungeonState): DungeonState {
  return { ...state, playerHp: Math.min(state.maxHp, state.playerHp + 8) };
}

function equipmentReward(state: DungeonState, reward: DungeonReward): DungeonState {
  return reward === 'power' ? { ...state, power: state.power + 2 } : { ...state, armor: state.armor + 1 };
}
