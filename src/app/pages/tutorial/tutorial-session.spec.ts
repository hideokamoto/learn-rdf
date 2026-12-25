import {
  forward,
  isSolved,
  pickOption,
  placeWord,
  resume,
  shakesAt,
  taskAt,
  TutorialState,
} from './tutorial-session';
import { TOTAL } from './tutorial-steps';

const WORDS = taskAt(0).tiles.map((tile) => tile.word);
const start = resume({});
const at = (step: number): TutorialState => ({ ...start, step });
const put = (state: TutorialState, word: string) => placeWord(state, WORDS.indexOf(word));

it('「猫 追う ねずみ」の順に置くと、文ができあがる', () => {
  const after = ['猫', '追う', 'ねずみ'].reduce(put, start);
  const { attempt } = after;
  expect(attempt.done).toBe(3);
  expect(isSolved(after)).toBe(true);
});

it('種類が違うカードは置けず、いまの枠を知らせる', () => {
  const after = put(start, '寝る');
  expect(after.attempt.done).toBe(0);
  expect(after.attempt.hint).toBe('いまは「だれが」の番です。色を見てみよう。');
});

it('種類が合っていても言葉が違えば、作りたい文を知らせる', () => {
  const after = put(start, 'ねずみ');
  expect(after.attempt.done).toBe(0);
  expect(after.attempt.hint).toContain('まずは「猫がねずみを追う」で作ってみよう。');
});

it('直前に外したカードだけが首を振る', () => {
  const after = put(put(start, '寝る'), '寝る');
  expect(shakesAt(after.attempt, WORDS.indexOf('寝る'))).toBe(2);
  expect(shakesAt(after.attempt, WORDS.indexOf('猫'))).toBe(0);
});

it('選択肢を外すと理由が出て、まだ解けていない', () => {
  const after = pickOption(at(1), 0);
  const { attempt } = after;
  expect(isSolved(after)).toBe(false);
  expect(attempt.hint).toContain('図はバラバラのままです');
});

it('外したあとに正解すると、解けて助言が消える', () => {
  const after = pickOption(pickOption(at(1), 0), 1);
  const { attempt } = after;
  expect(isSolved(after)).toBe(true);
  expect(attempt.hint).toBe('');
});

it('外した選択肢は、押した順に残る', () => {
  const after = pickOption(at(2), 2);
  expect(after.attempt.missed).toEqual([2]);
});

it('次へ進むと、助言もミスも残らない', () => {
  const after = forward(pickOption(at(1), 0));
  expect(after.step).toBe(2);
  expect(after.attempt).toEqual({ done: 0, missed: [], hint: '' });
});

it('おわり画面より先へは進まず、解けた扱いにもならない', () => {
  expect(forward(at(TOTAL)).step).toBe(TOTAL);
  expect(isSolved(at(TOTAL))).toBe(false);
});

it('保存した続きから始まる', () => {
  expect(resume({ step: 3 })).toEqual({ step: 3, attempt: { done: 0, missed: [], hint: '' } });
});

it.each([
  ['x', 0],
  [99, TOTAL],
  [-1, 0],
  [2.9, 2],
  [undefined, 0],
])('壊れた続き %s は 0〜6 の %s になる', (saved, expected) => {
  expect(resume({ step: saved }).step).toBe(expected);
});
