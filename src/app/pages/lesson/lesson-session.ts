import { Checkpoint, clampInt } from '../../core/progress/progress-record';
import { Mark } from '../../shared/quiz/option';

/** まだ押していない選択は null */
export type Picked = number | null;

/** 3問目の決着。open=まだ、solved=選んで当てた、shown=答えを見た */
export type Verdict = 'open' | 'solved' | 'shown';

/** 2問目。tried は外した操作だけが入るので、pick が tried の外にあれば解けている */
export interface Q2State {
  readonly pick: Picked;
  readonly tried: readonly number[];
}

export interface Q3State {
  readonly wrong: readonly number[];
  readonly verdict: Verdict;
}

/** 1項目ぶんの途中と、ステージ全体の得点 */
export interface LessonSession {
  readonly step: number;
  readonly q1Correct: number;
  readonly q3FirstTry: number;
  readonly finished: boolean;
  readonly q1: Picked;
  readonly q2: Q2State;
  readonly q3: Q3State;
}

type ItemField = 'q1' | 'q2' | 'q3';
type ScoreField = 'step' | 'q1Correct' | 'q3FirstTry' | 'finished';
type ItemPart = Pick<LessonSession, ItemField>;
type Scores = Pick<LessonSession, ScoreField>;

/** 項目を始めたときの状態 */
const FRESH: ItemPart = {
  q1: null,
  q2: { pick: null, tried: [] },
  q3: { wrong: [], verdict: 'open' },
};

/** 保存データは信用しない。範囲内の整数に直してから使う */
export function resume(origin: Checkpoint, count: number): LessonSession {
  return { ...FRESH, ...scores(origin, count) };
}

function scores(origin: Checkpoint, count: number): Scores {
  return {
    step: clampInt(origin['step'], 0, count - 1),
    q1Correct: clampInt(origin['q1Correct'], 0, count),
    q3FirstTry: clampInt(origin['q3FirstTry'], 0, count),
    finished: origin['finished'] === true,
  };
}

/** 「次の項目へ」「ステージを終える」で保存する中身 */
export function checkpointOf(session: LessonSession): Checkpoint {
  const { step, q1Correct, q3FirstTry, finished } = session;
  return { step, q1Correct, q3FirstTry, finished };
}

/** 1問目は1回だけ。答えた直後に全部開示するので、やり直しはない */
export function answerQ1(session: LessonSession, correct: number, index: number): LessonSession {
  const { q1 } = session;
  return q1 === null ? takeQ1(session, correct, index) : session;
}

function takeQ1(session: LessonSession, correct: number, index: number): LessonSession {
  const gained = index === correct ? 1 : 0;
  return { ...session, q1: index, q1Correct: session.q1Correct + gained };
}

/** 2問目は正しい操作まで何度でも試せる */
export function tryAction(session: LessonSession, correct: number, index: number): LessonSession {
  const next = nextQ2(session.q2, correct, index);
  return q2Done(session.q2) ? session : { ...session, q2: next };
}

function nextQ2(q2: Q2State, correct: number, index: number): Q2State {
  const tried = index === correct ? q2.tried : added(q2.tried, index);
  return { pick: index, tried };
}

/** 3問目は正解するまで選び直せる。一発で当てた項目だけを数える */
export function answerQ3(session: LessonSession, correct: number, index: number): LessonSession {
  const { q3 } = session;
  return isOpen(q3) ? takeQ3(session, correct, index) : session;
}

function takeQ3(session: LessonSession, correct: number, index: number): LessonSession {
  const { q3 } = session;
  const missed: Q3State = { wrong: added(q3.wrong, index), verdict: 'open' };
  return index === correct ? solved(session) : { ...session, q3: missed };
}

function solved(session: LessonSession): LessonSession {
  const { wrong } = session.q3;
  const q3: Q3State = { wrong, verdict: 'solved' };
  const gained = wrong.length === 0 ? 1 : 0;
  return { ...session, q3, q3FirstTry: session.q3FirstTry + gained };
}

/** 「答えと理由を見る」。一発正解には数えない */
export function revealQ3(session: LessonSession): LessonSession {
  const shown: Q3State = { wrong: session.q3.wrong, verdict: 'shown' };
  return isOpen(session.q3) ? { ...session, q3: shown } : session;
}

/** 最後の項目なら、ステージを終える */
export function nextItem(session: LessonSession, count: number): LessonSession {
  const { step } = session;
  return step >= count - 1 ? { ...session, finished: true } : advance(session);
}

function advance(session: LessonSession): LessonSession {
  return { ...session, ...FRESH, step: session.step + 1 };
}

export function q2Done(q2: Q2State): boolean {
  return q2.pick !== null && !q2.tried.includes(q2.pick);
}

export function isOpen(q3: Q3State): boolean {
  return q3.verdict === 'open';
}

/** 終えたステージは、開き直しても満ちたまま */
export function percentOf(session: LessonSession, count: number): number {
  const { finished } = session;
  return finished ? 100 : Math.round((solvedSoFar(session) / (count * 3)) * 100);
}

/** 旧版と同じ数え方。1項目は3問ぶん */
function solvedSoFar(session: LessonSession): number {
  const { step } = session;
  return step * 3 + solvedHere(session);
}

function solvedHere(session: LessonSession): number {
  const asked = session.q1 === null ? 0 : 1;
  const acted = q2Done(session.q2) ? 1 : 0;
  return asked + acted + (isOpen(session.q3) ? 0 : 1);
}

/** 1問目：答えた後は、正解に✓、選んだ間違いに✕ */
export function q1Mark(q1: Picked, correct: number, index: number): Mark {
  return q1 === null ? 'idle' : shownQ1(q1, correct, index);
}

function shownQ1(pick: number, correct: number, index: number): Mark {
  return index === correct ? 'right' : wrongIf(index === pick);
}

/** 2問目：外した操作に✕、解けたら正しい操作に✓ */
export function actionMark(q2: Q2State, correct: number, index: number): Mark {
  const { tried } = q2;
  const right = index === correct && q2Done(q2);
  return right ? 'right' : wrongIf(tried.includes(index));
}

/** 3問目：外した選択肢に✕、決着したら正解に✓ */
export function q3Mark(q3: Q3State, correct: number, index: number): Mark {
  const { wrong } = q3;
  const right = index === correct && !isOpen(q3);
  return right ? 'right' : wrongIf(wrong.includes(index));
}

function wrongIf(hit: boolean): Mark {
  return hit ? 'wrong' : 'idle';
}

/** 同じ番号は増やさない */
function added(list: readonly number[], index: number): readonly number[] {
  return list.includes(index) ? list : [...list, index];
}
