import { LESSONS } from './content/lesson-content';
import {
  actionMark,
  answerQ1,
  answerQ3,
  checkpointOf,
  isOpen,
  nextItem,
  percentOf,
  q1Mark,
  q2Done,
  q3Mark,
  resume,
  revealQ3,
  tryAction,
} from './lesson-session';

const COUNT = 7;

/** 外してから正しい操作を押した状態 */
function solvedAfterMiss() {
  return tryAction(tryAction(START, 1, 0), 1, 1);
}
const START = resume({}, COUNT);

it('はじめは1項目め、得点は0、どの問いも未回答', () => {
  expect(START.step).toBe(0);
  expect(START.q1Correct).toBe(0);
  expect(START.q1).toBeNull();
  expect(START.finished).toBe(false);
});

it('ステージ3と4は、どちらも7項目', () => {
  expect(LESSONS.s3).toHaveLength(COUNT);
  expect(LESSONS.s4).toHaveLength(COUNT);
});

it('1問目に当てると、当てた項目が1つ増える', () => {
  const after = answerQ1(START, 1, 1);
  expect(after.q1).toBe(1);
  expect(after.q1Correct).toBe(1);
});

it('1問目を外しても先へ進み、得点は増えない', () => {
  const after = answerQ1(START, 1, 0);
  expect(after.q1).toBe(0);
  expect(after.q1Correct).toBe(0);
});

it('1問目は答え直せない', () => {
  const once = answerQ1(START, 1, 0);
  expect(answerQ1(once, 1, 1)).toBe(once);
});

it('1問目は、答えると正解に✓、選んだ間違いに✕が付く', () => {
  expect(q1Mark(null, 1, 1)).toBe('idle');
  expect(q1Mark(0, 1, 1)).toBe('right');
  expect(q1Mark(0, 1, 0)).toBe('wrong');
  expect(q1Mark(0, 1, 2)).toBe('idle');
});

it('2問目は、正しい操作を押すまで何度でも試せる', () => {
  const { q2 } = tryAction(START, 1, 0);
  expect(q2Done(q2)).toBe(false);
  expect(q2Done(tryAction(tryAction(START, 1, 0), 1, 1).q2)).toBe(true);
});

it('2問目は、外した操作に✕、解けたら正しい操作に✓', () => {
  const { q2 } = tryAction(START, 1, 0);
  expect(actionMark(q2, 1, 0)).toBe('wrong');
  expect(actionMark(q2, 1, 1)).toBe('idle');
  expect(actionMark(solvedAfterMiss().q2, 1, 1)).toBe('right');
});

it('2問目を解いた後は、もう操作を受け付けない', () => {
  const done = tryAction(START, 1, 1);
  expect(tryAction(done, 1, 0)).toBe(done);
});

it('3問目を一発で当てると、一発で解いた項目が増える', () => {
  const after = answerQ3(START, 1, 1);
  expect(after.q3FirstTry).toBe(1);
  expect(isOpen(after.q3)).toBe(false);
});

it('3問目は外しても選び直せるが、一発には数えない', () => {
  const { q3 } = answerQ3(START, 1, 0);
  expect(isOpen(q3)).toBe(true);
  expect(answerQ3(answerQ3(START, 1, 0), 1, 1).q3FirstTry).toBe(0);
});

it('3問目は、外した選択肢に✕、決着したら正解に✓', () => {
  const { q3 } = answerQ3(START, 1, 2);
  expect(q3Mark(q3, 1, 2)).toBe('wrong');
  expect(q3Mark(q3, 1, 1)).toBe('idle');
  expect(q3Mark(answerQ3(answerQ3(START, 1, 2), 1, 1).q3, 1, 1)).toBe('right');
});

it('答えを見ると決着するが、一発には数えない', () => {
  const shown = revealQ3(START);
  expect(isOpen(shown.q3)).toBe(false);
  expect(shown.q3FirstTry).toBe(0);
  expect(q3Mark(shown.q3, 1, 1)).toBe('right');
});

it('決着した後は、答えを見ても選び直しても変わらない', () => {
  const solvedOnce = answerQ3(START, 1, 1);
  expect(revealQ3(solvedOnce)).toBe(solvedOnce);
  expect(answerQ3(solvedOnce, 1, 0)).toBe(solvedOnce);
});

it('次の項目へ進むと、その項目の途中は消えて得点は残る', () => {
  const answered = answerQ3(answerQ1(START, 1, 1), 1, 1);
  const next = nextItem(answered, COUNT);
  expect(next.step).toBe(1);
  expect(next.q1).toBeNull();
  expect(next.q1Correct).toBe(1);
});

it('最後の項目で終えると、終わった印が付く', () => {
  const last = nextItem({ ...START, step: COUNT - 1 }, COUNT);
  expect(last.finished).toBe(true);
  expect(last.step).toBe(COUNT - 1);
});

it('保存するのは、続きの位置と2つの得点と終わった印だけ', () => {
  expect(checkpointOf(START)).toEqual({ step: 0, q1Correct: 0, q3FirstTry: 0, finished: false });
});

it('前回の続きから始められる', () => {
  const session = resume({ step: 3, q1Correct: 2, q3FirstTry: 1, finished: false }, COUNT);
  expect(session.step).toBe(3);
  expect(session.q1Correct).toBe(2);
  expect(session.q3FirstTry).toBe(1);
});

it('終わった印が残っていれば、終わりの画面から始まる', () => {
  expect(resume({ step: 6, finished: true }, COUNT).finished).toBe(true);
});

it.each([
  [{ step: 1e9 }, COUNT - 1],
  [{ step: -5 }, 0],
  [{ step: 'x' }, 0],
  [{ step: 2.9 }, 2],
  [{}, 0],
])('壊れた保存データ %o の続きは %i 項目めに直る', (saved, step) => {
  expect(resume(saved, COUNT).step).toBe(step);
});

it('得点も項目数までに丸める', () => {
  const session = resume({ q1Correct: 99, q3FirstTry: -1, finished: 'yes' }, COUNT);
  expect(session.q1Correct).toBe(COUNT);
  expect(session.q3FirstTry).toBe(0);
  expect(session.finished).toBe(false);
});

it('進み具合は、1項目3問ぶんで数える', () => {
  expect(percentOf(START, COUNT)).toBe(0);
  expect(percentOf(answerQ1(START, 1, 1), COUNT)).toBe(5);
  expect(percentOf({ ...START, step: COUNT - 1 }, COUNT)).toBe(86);
});

it('終えたステージは、開き直しても進み具合が満ちている', () => {
  const reopened = resume({ step: COUNT - 1, finished: true }, COUNT);
  expect(percentOf(reopened, COUNT)).toBe(100);
});

it('どの項目にも、正しい操作がちょうど1つある', () => {
  const items = [...LESSONS.s3, ...LESSONS.s4];
  expect(items.map((item) => item.actionCorrect)).not.toContain(-1);
  expect(items.every((item) => item.actionCorrect < item.actions.length)).toBe(true);
});

it('どの項目でも、正解の番号は選択肢の中にある', () => {
  const items = [...LESSONS.s3, ...LESSONS.s4];
  expect(items.every((item) => item.q1Options[item.q1Correct] !== undefined)).toBe(true);
  expect(items.every((item) => item.q3Options[item.q3Correct] !== undefined)).toBe(true);
});
