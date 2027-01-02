import { expect, it } from 'vitest';
import { attackDungeon, chooseDungeonReward, DUNGEON_ENEMIES, DungeonState, startDungeon } from './dungeon-session';

function hit(state: DungeonState, index: number): DungeonState {
  return attackDungeon(state, DUNGEON_ENEMIES[index].answer);
}

function firstDead(): DungeonState {
  return hit(hit(hit(startDungeon(), 0), 0), 0);
}

it('正しいスキルは敵にダメージを与える', () => {
  const state = hit(startDungeon(), 0);
  expect([state.enemyHp, state.playerHp, state.lastTone]).toEqual([8, 30, 'hit']);
});

it('連続ヒットでダメージが伸びる', () => {
  expect(hit(hit(startDungeon(), 0), 0).enemyHp).toBe(1);
});

it('敵を倒すと報酬選択になる', () => {
  expect(firstDead().rewardPending).toBe(true);
});

it('報酬を選ぶと次の敵が出る', () => {
  const state = chooseDungeonReward(firstDead(), 'power');
  expect([state.enemyIndex, state.enemyHp, state.power, state.lastDamage]).toEqual([1, DUNGEON_ENEMIES[1].hp, 2, 0]);
});

it('間違えると反撃を受ける', () => {
  const state = attackDungeon(startDungeon(), '印刷する');
  expect([state.playerHp, state.streak, state.lastTone]).toEqual([27, 0, 'hurt']);
});

it('HPが尽きると失敗する', () => {
  const weak: DungeonState = { ...startDungeon(), playerHp: 3 };
  expect(attackDungeon(weak, '印刷する').failed).toBe(true);
});

it('最後の敵を倒すとクリアになる', () => {
  const boss: DungeonState = { ...startDungeon(), enemyIndex: 2, enemyHp: 6, power: 3 };
  expect(hit(boss, 2).finished).toBe(true);
});
