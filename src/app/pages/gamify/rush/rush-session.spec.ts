import { expect, it } from 'vitest';
import { answerRush, RUSH_QUESTIONS, rushFever, rushRank, startRush, timeoutRush } from './rush-session';

it('正解は残り時間ボーナス込みで加点する', () => {
  const state = answerRush(startRush(), RUSH_QUESTIONS[0].answer, 120);
  expect([state.score, state.lastGain]).toEqual([220, 220]);
});

it('正解はライフを減らさず次へ進む', () => {
  const state = answerRush(startRush(), RUSH_QUESTIONS[0].answer, 120);
  expect([state.index, state.lives, state.combo]).toEqual([1, 3, 1]);
});

it('ミスはライフとコンボを失う', () => {
  const state = answerRush(startRush(), '飛ぶ', 120);
  expect([state.lives, state.combo, state.misses]).toEqual([2, 0, 1]);
});

it('時間切れもミスとして進む', () => {
  const state = timeoutRush(startRush());
  expect([state.index, state.lives, state.lastTone]).toEqual([1, 2, 'timeout']);
});

it('3連続正解でフィーバーになる', () => {
  const one = answerRush(startRush(), RUSH_QUESTIONS[0].answer, 0);
  const two = answerRush(one, RUSH_QUESTIONS[1].answer, 0);
  expect(rushFever(answerRush(two, RUSH_QUESTIONS[2].answer, 0))).toBe(true);
});

it('ライフが尽きると終了する', () => {
  const one = timeoutRush(startRush());
  const two = timeoutRush(one);
  expect(timeoutRush(two).finished).toBe(true);
});

it('全問正解ならSランクになる', () => {
  const state = RUSH_QUESTIONS.reduce((current, question) => answerRush(current, question.answer, 100), startRush());
  expect(rushRank(state)).toBe('S');
});
