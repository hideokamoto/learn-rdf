import { Checkpoint, clampInt } from '../../core/progress/progress-record';
import { Mark } from '../../shared/quiz/option';
import { PredictKind, Question, QUESTIONS } from './stage2-data';

/** 最後の1つ（7問目）は、結果だけを出す画面 */
export const LAST = QUESTIONS.length + 1;

/** 1問の中の進み具合 */
export interface Attempt {
  /** 選んだ予想。1つ選ぶ問題では1つだけ入る */
  readonly picked: readonly string[];
  /** 予想を固定したか。固定するまで、動かす段階は出さない */
  readonly locked: boolean;
  /** 動かす段階を終えた数。言葉を並べる問題では、正しく置いた数 */
  readonly done: number;
  /** 最後に順番を間違えた言葉。ヒントを出し、その言葉だけ首を振る */
  readonly wrong: string;
  /** 間違えた回数。増えるたびに首を振る */
  readonly bumps: number;
}

export interface Stage2State {
  /** 何問目か。1〜7 */
  readonly q: number;
  /** 予想が当たった回数。0〜6 */
  readonly hits: number;
  readonly attempt: Attempt;
}

const FRESH: Attempt = { picked: [], locked: false, done: 0, wrong: '', bumps: 0 };

const NO_WORDS: readonly string[] = [];

/**
 * 正誤の色の表。[選んだか, 正解か] の 00・01・10・11 で引く。
 * hidden は、実際に動かして結果が出るまで正誤を伏せる状態
 */
type MarkRow = readonly Mark[];
type MarkStage = 'hidden' | PredictKind;
const MARKS: Readonly<Record<MarkStage, MarkRow>> = {
  hidden: ['idle', 'idle', 'chosen', 'chosen'],
  one: ['idle', 'right', 'wrong', 'right'],
  many: ['idle', 'missed', 'wrong', 'right'],
};

/** 保存されているのは何問目と的中数だけ。問題の途中は復元しない */
export function resume(saved: Checkpoint): Stage2State {
  return {
    q: clampInt(saved['q'], 1, LAST),
    hits: clampInt(saved['hits'], 0, QUESTIONS.length),
    attempt: FRESH,
  };
}

export function checkpoint({ q, hits }: Stage2State): Checkpoint {
  return { q, hits };
}

export function questionAt({ q }: Stage2State): Question | undefined {
  return QUESTIONS[q - 1];
}

/** 動かす段階の数。ここまで進んだら結果を出す */
export function moves({ act }: Question): number {
  return act.steps?.length ?? act.order?.answer.length ?? 0;
}

export function wordOrder({ act }: Question): readonly string[] {
  return act.order?.answer ?? NO_WORDS;
}

/** すでに並べ終えた言葉 */
export function placed(question: Question, state: Stage2State): readonly string[] {
  return wordOrder(question).slice(0, doneCount(state));
}

export function doneCount({ attempt }: Stage2State): number {
  return attempt.done;
}

export function isLocked({ attempt }: Stage2State): boolean {
  return attempt.locked;
}

/** まだ何も選んでいないあいだと、固定したあとは、固定できない */
export function canLock({ attempt }: Stage2State): boolean {
  return attempt.picked.length > 0 && !attempt.locked;
}

/** 動かし終わって、結果を見せてよいか */
export function isSettled(state: Stage2State, question: Question): boolean {
  return isLocked(state) && doneCount(state) >= moves(question);
}

/** 1つ選ぶ問題。選んだ時点で固定し、選び直せなくする */
export function pickOne({ q, hits, attempt }: Stage2State, choice: string): Stage2State {
  return { q, hits, attempt: { ...attempt, picked: [choice], locked: true } };
}

/** 全部選ぶ問題。固定するまでは、何度でも選び直せる */
export function toggle({ q, hits, attempt }: Stage2State, choice: string): Stage2State {
  return { q, hits, attempt: { ...attempt, picked: switched(attempt.picked, choice) } };
}

export function lockIn({ q, hits, attempt }: Stage2State): Stage2State {
  return { q, hits, attempt: { ...attempt, locked: true } };
}

/** 動かす段階を1つ進める。最後まで進んだら、予想が当たっていた分を足す */
export function step({ q, hits, attempt }: Stage2State, question: Question): Stage2State {
  const moved: Attempt = { ...attempt, done: attempt.done + 1, wrong: '' };
  return { q, hits: hits + earned(moved, question), attempt: moved };
}

/** 言葉を1つ押す。順番どおりなら1つ進み、違えばヒントを出す */
export function tapWord(state: Stage2State, question: Question, word: string): Stage2State {
  const wanted = wantedWord(state, question);
  return word === wanted ? step(state, question) : stumble(state, word);
}

/** 次の問題へ。問題の途中は持ち越さない */
export function advance({ q, hits }: Stage2State): Stage2State {
  return { q: clampInt(q + 1, 1, LAST), hits, attempt: FRESH };
}

export function isHit(state: Stage2State, question: Question): boolean {
  return matches(pickedOf(state), answerOf(question));
}

/** 予想の見え方。正誤の色は、実際に動かして結果が出るまで伏せる */
export function markOf(state: Stage2State, question: Question, choice: string): Mark {
  const row = MARKS[markStage(state, question)];
  return row[index(pickedOf(state).includes(choice), answerOf(question).includes(choice))];
}

/** 順番を間違えた言葉。合っていれば空 */
export function wrongWord({ attempt }: Stage2State): string {
  return attempt.wrong;
}

export function bumpsFor(state: Stage2State, word: string): number {
  return wrongWord(state) === word ? bumpCount(state) : 0;
}

function bumpCount({ attempt }: Stage2State): number {
  return attempt.bumps;
}

export function isPicked(state: Stage2State, choice: string): boolean {
  return pickedOf(state).includes(choice);
}

function pickedOf({ attempt }: Stage2State): readonly string[] {
  return attempt.picked;
}

function answerOf({ predict }: Question): readonly string[] {
  return predict.answer;
}

function markStage(state: Stage2State, question: Question): MarkStage {
  return isSettled(state, question) ? kindOf(question) : 'hidden';
}

function kindOf({ predict }: Question): PredictKind {
  return predict.kind;
}

function index(picked: boolean, correct: boolean): number {
  return Number(picked) * 2 + Number(correct);
}

function wantedWord(state: Stage2State, question: Question): string {
  return wordOrder(question)[doneCount(state)] ?? '';
}

function stumble({ q, hits, attempt }: Stage2State, word: string): Stage2State {
  return { q, hits, attempt: { ...attempt, wrong: word, bumps: attempt.bumps + 1 } };
}

function earned({ done, picked }: Attempt, question: Question): number {
  return done === moves(question) && matches(picked, answerOf(question)) ? 1 : 0;
}

function matches(chosen: readonly string[], answer: readonly string[]): boolean {
  return chosen.length === answer.length && chosen.every((one) => answer.includes(one));
}

function switched(picked: readonly string[], choice: string): readonly string[] {
  return picked.includes(choice) ? picked.filter((one) => one !== choice) : [...picked, choice];
}
