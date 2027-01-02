import { expect, it } from 'vitest';
import { buyGachaTicket, gachaCardOf, gachaLevel, GachaState, pullGacha, rechargeGachaTicket, startGacha } from './gacha-session';

it('ガチャはチケットを消費してカードを引く', () => {
  const state = pullGacha(startGacha(), 0.1, 0);
  expect([state.tickets, state.pulls, state.collection.length]).toEqual([6, 1, 1]);
});

it('高い乱数はSRを引く', () => {
  expect(gachaCardOf(pullGacha(startGacha(), 0.95, 0))?.rarity).toBe('SR');
});

it('チケットがなければ引けない', () => {
  const empty: GachaState = { ...startGacha(), tickets: 0 };
  expect(pullGacha(empty, 0.1, 0)).toBe(empty);
});

it('重複カードはXPに変わる', () => {
  const owned: GachaState = { ...startGacha(), collection: ['subject'] };
  expect(pullGacha(owned, 0.1, 0).xp).toBe(50);
});

it('セット完成でボーナスXPが入る', () => {
  const nearly: GachaState = { ...startGacha(), collection: ['predicate', 'object'] };
  const state = pullGacha(nearly, 0.1, 0);
  expect([state.claimedSets, state.xp]).toEqual([['triple'], 145]);
});

it('XP100でチケットを買える', () => {
  const rich: GachaState = { ...startGacha(), xp: 100, tickets: 0 };
  expect([buyGachaTicket(rich).xp, buyGachaTicket(rich).tickets]).toEqual([0, 1]);
});

it('チケット交換でレベルは下がらない', () => {
  const rich: GachaState = { ...startGacha(), xp: 150, totalXp: 150 };
  expect(gachaLevel(buyGachaTicket(rich))).toBe(2);
});

it('5回目は低い乱数でもSR確定になる', () => {
  const fifth: GachaState = { ...startGacha(), pulls: 4 };
  expect(gachaCardOf(pullGacha(fifth, 0.1, 0))?.rarity).toBe('SR');
});

it('チケットは時間回復するが上限3で止まる', () => {
  const empty: GachaState = { ...startGacha(), tickets: 0 };
  const full: GachaState = { ...startGacha(), tickets: 3 };
  expect([rechargeGachaTicket(empty).tickets, rechargeGachaTicket(full).tickets]).toEqual([1, 3]);
});
