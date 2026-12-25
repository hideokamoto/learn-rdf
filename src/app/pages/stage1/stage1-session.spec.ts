import { Checkpoint } from '../../core/progress/progress-record';
import {
  checkpoint,
  chosen,
  gateNote,
  hint,
  isDone,
  mainLabel,
  message,
  next,
  pick,
  questionOf,
  ready,
  resume,
  Stage1State,
  submit,
  unslot,
} from './stage1-session';

const fresh = (): Stage1State => resume({});
const at = (cleared: number): Stage1State => resume({ cleared });
const fill = (state: Stage1State, words: readonly string[]): Stage1State =>
  words.reduce(pick, state);

const BROKEN: readonly (readonly [Checkpoint, number])[] = [
  [{}, 0],
  [{ cleared: 'x' }, 0],
  [{ cleared: -1 }, 0],
  [{ cleared: 2.9 }, 2],
  [{ cleared: 99 }, 6],
];

it('主語・述語・目的語の順に入れると正解になる', () => {
  const done = submit(fill(fresh(), ['ねずみ', '食べる', 'ケーキ']));
  const { cleared } = done;
  expect(cleared).toBe(1);
  expect(message(done)?.tone).toBe('ok');
});

it('並びが違うと、間違いとして数える', () => {
  const wrong = fill(fresh(), ['ねずみ', 'ケーキ', '食べる']);
  const { misses, cleared } = submit(submit(wrong));
  expect(misses).toBe(2);
  expect(cleared).toBe(0);
});

it('2回目の間違いでは、一言が足される', () => {
  const wrong = fill(fresh(), ['ねずみ', 'ケーキ', '食べる']);
  expect(message(submit(wrong))?.lines).toHaveLength(1);
  expect(message(submit(submit(wrong)))?.lines).toHaveLength(2);
});

it('枠が空いているあいだは答え合わせできない', () => {
  const filled = fill(fresh(), ['ねずみ', '食べる', 'ケーキ']);
  expect(ready(filled)).toBe(true);
  expect(ready(unslot(filled, 1))).toBe(false);
});

it('入れた言葉は、枠を空けるともう一度使える', () => {
  const filled = fill(fresh(), ['ねずみ', 'ケーキ', '食べる']);
  const freed = unslot(filled, 1);
  expect(chosen(freed, 'ケーキ')).toBe(false);
  expect(fill(freed, ['ケーキ']).picks).toEqual(['ねずみ', 'ケーキ', '食べる']);
});

it('1つ選ぶ問題は、選び直すと前の選択が外れる', () => {
  const picked = fill(at(1), ['ケーキ', 'ねずみ']);
  expect(chosen(picked, 'ねずみ')).toBe(true);
  expect(chosen(picked, 'ケーキ')).toBe(false);
});

it('全部選ぶ問題は、押すたびに入り切りする', () => {
  const on = pick(at(4), 'ミケ');
  expect(ready(on)).toBe(true);
  expect(ready(pick(on, 'ミケ'))).toBe(false);
});

it('全部選ぶ問題は、選ぶ順番が違っても正解になる', () => {
  expect(submit(fill(at(4), ['3', 'ミケ'])).cleared).toBe(5);
  expect(submit(fill(at(4), ['ミケ', '3', 'ねずみ'])).cleared).toBe(4);
});

it('名札は、どちらの猫か分かるものでないと正解にならない', () => {
  const vague = fill(at(3), ['ex:mike', 'ex:mike-neighbor']);
  const clear = fill(at(3), ['ex:mike-home', 'ex:mike-neighbor']);
  expect(submit(vague).cleared).toBe(3);
  expect(submit(clear).cleared).toBe(4);
});

it('正解したあとは、言葉を押しても変わらない', () => {
  const done = submit(fill(fresh(), ['ねずみ', '食べる', 'ケーキ']));
  expect(pick(done, 'ケーキ')).toEqual(done);
  expect(hint(done)).toEqual(done);
});

it('保存された続きから、その次の問題で始まる', () => {
  const state = resume({ cleared: 2, misses: 7, hintsUsed: 3 });
  const { misses, hintsUsed } = state;
  expect(questionOf(state)?.concept).toBe('クエリ');
  expect(misses).toBe(7);
  expect(hintsUsed).toBe(3);
});

it.each(BROKEN)('壊れた保存データ %o は %i 問クリアとして読む', (saved, cleared) => {
  expect(resume(saved).cleared).toBe(cleared);
});

it('保存するのは、クリア数・ミス・ヒントの数と印だけ', () => {
  const state = resume({ cleared: 3, misses: 4, hintsUsed: 5, 余計: true });
  expect(checkpoint(state)).toEqual({ cleared: 3, misses: 4, hintsUsed: 5, hinted: false });
});

it('ヒントは同じ問題で何度見ても1回だけ数える', () => {
  const once = hint(fresh());
  const { hintsUsed } = once;
  expect(hintsUsed).toBe(1);
  expect(hint(once).hintsUsed).toBe(1);
});

it('次の問題へ進んでも、ミスとヒントの数は残る', () => {
  const second = next(submit(fill(hint(fresh()), ['ねずみ', '食べる', 'ケーキ'])));
  const { hintsUsed } = second;
  expect(hintsUsed).toBe(1);
  expect(hint(second).hintsUsed).toBe(2);
  expect(questionOf(second)?.concept).toBe('グラフとノード');
});

it('6問目に正解しても、結果を見るまでは完了にならない', () => {
  const done = submit(pick(at(5), 'correct'));
  expect(mainLabel(done)).toBe('結果を見る');
  expect(gateNote(done)).toBe('6項目すべてクリアしました');
  expect(isDone(done)).toBe(false);
  expect(isDone(next(done))).toBe(true);
});

it('クリア済みの保存データからは、結果の画面で始まる', () => {
  expect(isDone(resume({ cleared: 6, misses: 5, hintsUsed: 1 }))).toBe(true);
  expect(questionOf(at(6))).toBeUndefined();
});

it('ヒントを見てから開き直しても、同じ問題では数え直さない', () => {
  const reopened = resume(checkpoint(hint(fresh())));
  expect(hint(reopened).hintsUsed).toBe(1);
});

it('正解した直後に開き直すと、次の問題のヒントは数える', () => {
  const solved = submit(fill(hint(fresh()), ['ねずみ', '食べる', 'ケーキ']));
  const { cleared, hintsUsed } = hint(resume(checkpoint(solved)));
  expect(cleared).toBe(1);
  expect(hintsUsed).toBe(2);
});
