import { Question, QUESTIONS } from './stage2-data';
import {
  advance,
  checkpoint,
  doneCount,
  isLocked,
  isSettled,
  LAST,
  lockIn,
  markOf,
  pickOne,
  placed,
  resume,
  Stage2State,
  step,
  tapWord,
  toggle,
  wordOrder,
  wrongWord,
} from './stage2-session';

const [MERGE, OPEN_WORLD, REVERSE] = QUESTIONS;

const RIGHT_1 = 'そのまま重ねるだけで答えられる';
const WRONG_1 = '「田中」が2回出てきて、重複で壊れる';
const RIGHT_3 = 'このデータのままで答えられる';

/** 動かす段階を最後まで進める */
function runAll(state: Stage2State, question: Question): Stage2State {
  return isSettled(state, question) ? state : runAll(step(state, question), question);
}

/** 言葉を、正しい順に押し続ける */
function tapAll(state: Stage2State, question: Question): Stage2State {
  return isSettled(state, question) ? state : tapAll(tapNext(state, question), question);
}

function tapNext(state: Stage2State, question: Question): Stage2State {
  return tapWord(state, question, wordOrder(question)[doneCount(state)]);
}

const hitsOf = ({ hits }: Stage2State): number => hits;

const stepOf = ({ q }: Stage2State): number => q;

it('保存された続きから、同じ問題と同じ的中数で再開する', () => {
  const state = resume({ q: 3, hits: 1 });
  expect(state.q).toBe(3);
  expect(state.hits).toBe(1);
});

it('保存の形は、公開済みの版と同じ q と hits だけ', () => {
  expect(checkpoint(resume({ q: 4, hits: 2 }))).toEqual({ q: 4, hits: 2 });
});

it.each([{}, { q: 'x', hits: null }, { q: -1, hits: 99 }, { q: 1e9, hits: 2.7 }])(
  '壊れた保存データ %o は、範囲内の問題と的中数に直す',
  (saved) => {
    const { q, hits } = resume(saved);
    expect(q).toBeGreaterThanOrEqual(1);
    expect(q).toBeLessThanOrEqual(LAST);
    expect(hits).toBeGreaterThanOrEqual(0);
    expect(hits).toBeLessThanOrEqual(QUESTIONS.length);
  },
);

it('予想を固定しても、実際に動かすまでは正誤の色を出さない', () => {
  const picked = pickOne(resume({}), WRONG_1);
  expect(markOf(picked, MERGE, WRONG_1)).toBe('chosen');
  expect(markOf(picked, MERGE, RIGHT_1)).toBe('idle');
});

it('予想を固定したあとは、選び直せない', () => {
  expect(isLocked(pickOne(resume({}), RIGHT_1))).toBe(true);
  expect(isLocked(toggle(resume({}), 'ポチ'))).toBe(false);
});

it('動かし終わると正解に印が付き、当てた予想は的中に入る', () => {
  const done = runAll(pickOne(resume({}), RIGHT_1), MERGE);
  expect(markOf(done, MERGE, RIGHT_1)).toBe('right');
  expect(hitsOf(done)).toBe(1);
});

it('外れた予想は的中に入らず、選んだものに間違いの印が付く', () => {
  const done = runAll(pickOne(resume({}), WRONG_1), MERGE);
  expect(markOf(done, MERGE, WRONG_1)).toBe('wrong');
  expect(markOf(done, MERGE, RIGHT_1)).toBe('right');
  expect(hitsOf(done)).toBe(0);
});

it('全部選ぶ問題では、選ばなかった正解にも印が残る', () => {
  const done = runAll(lockIn(toggle(resume({}), 'ミケ')), OPEN_WORLD);
  expect(markOf(done, OPEN_WORLD, 'ポチ')).toBe('missed');
  expect(markOf(done, OPEN_WORLD, 'ミケ')).toBe('wrong');
  expect(hitsOf(done)).toBe(0);
});

it('全部選ぶ問題は、過不足なく選んだときだけ的中になる', () => {
  const undone = toggle(toggle(resume({}), 'ハナ'), 'ハナ');
  expect(hitsOf(runAll(lockIn(toggle(undone, 'ポチ')), OPEN_WORLD))).toBe(1);
});

it('言葉は順番どおりのときだけ並び、違えばヒントの相手が残る', () => {
  const locked = pickOne(resume({}), RIGHT_3);
  const stumbled = tapWord(locked, REVERSE, '佐藤');
  expect(placed(REVERSE, stumbled)).toEqual([]);
  expect(wrongWord(stumbled)).toBe('佐藤');
  expect(placed(REVERSE, tapWord(stumbled, REVERSE, '尼崎'))).toEqual(['尼崎']);
});

it('最後まで並べ終えると結果が出て、ヒントは消える', () => {
  const done = tapAll(pickOne(resume({}), RIGHT_3), REVERSE);
  expect(isSettled(done, REVERSE)).toBe(true);
  expect(wrongWord(done)).toBe('');
  expect(hitsOf(done)).toBe(1);
});

it('次の問題へ進むと、的中は残り、問題の途中は持ち越さない', () => {
  const moved = advance(runAll(pickOne(resume({}), RIGHT_1), MERGE));
  expect(stepOf(moved)).toBe(2);
  expect(hitsOf(moved)).toBe(1);
  expect(isLocked(moved)).toBe(false);
});

it('最後の画面より先へは進まない', () => {
  expect(stepOf(advance(resume({ q: LAST, hits: 6 })))).toBe(LAST);
});
