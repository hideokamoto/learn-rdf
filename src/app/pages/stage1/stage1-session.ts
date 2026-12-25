import { Checkpoint, clampInt } from '../../core/progress/progress-record';
import { FeedbackMessage } from '../../shared/quiz/feedback';
import { Mode, Question, QUESTIONS } from './stage1-data';

/** 返事の種類。none は何も出ていない状態 */
export type NoteKind = 'none' | 'hint' | 'wrong' | 'ok';
type Step = 'more' | 'end';
type Picks = readonly string[];

export interface Stage1State {
  /** 正解した数。6で全問クリア */
  readonly cleared: number;
  /** いまの問題に正解して、次へ進む前の状態 */
  readonly solved: boolean;
  readonly misses: number;
  readonly hintsUsed: number;
  /** いまの問題で間違えた回数 */
  readonly attempts: number;
  /** いまの問題のヒントを数えたか */
  readonly hinted: boolean;
  /** 選んだ言葉。枠に入れる問題では枠の数だけ並び、空の枠は '' */
  readonly picks: Picks;
  readonly note: NoteKind;
}

export const SIZE = QUESTIONS.length;

const BLANK = '';
const COUNT_MAX = 1e6;
const FRESH = { solved: false, attempts: 0, hinted: false, note: 'none' } as const;
const NEXT_LABEL = { more: '次の問題へ', end: '結果を見る' } as const;
const NEXT_NOTE = { more: '次の問題が開きました', end: '6項目すべてクリアしました' } as const;

const READY: Readonly<Record<Mode, (picks: Picks) => boolean>> = {
  fill: (picks) => picks.every((word) => word !== BLANK),
  one: (picks) => picks.length === 1,
  many: (picks) => picks.length > 0,
};

const SAME: Readonly<Record<Mode, (picks: Picks, answer: string) => boolean>> = {
  fill: (picks, answer) => picks.join('|') === answer,
  one: (picks, answer) => picks.join('|') === answer,
  many: (picks, answer) => sorted(picks) === sorted(answer.split('|')),
};

const PLACE: Readonly<Record<Mode, (picks: Picks, word: string) => Picks>> = {
  fill: (picks, word) => placed(picks, word),
  one: (_picks, word) => [word],
  many: (picks, word) => toggled(picks, word),
};

const NOTES: Readonly<Record<NoteKind, (q: Question, tries: number) => FeedbackMessage | null>> = {
  none: () => null,
  hint: (q) => ({ tone: 'hint', title: 'ヒント', lines: [q.hint] }),
  wrong: (q, tries) => ({ tone: 'ng', title: 'もう一度考えてみよう', lines: wrongLines(q, tries) }),
  ok: (q) => ({ tone: 'ok', title: `正解 — ${q.concept}`, lines: [q.ok] }),
};

/** 保存データから組み立てる。数が壊れていても範囲内に直す */
export function resume(saved: Checkpoint): Stage1State {
  const cleared = clampInt(saved['cleared'], 0, SIZE);
  const misses = clampInt(saved['misses'], 0, COUNT_MAX);
  const hintsUsed = clampInt(saved['hintsUsed'], 0, COUNT_MAX);
  return { ...start(cleared), misses, hintsUsed, hinted: saved['hinted'] === true };
}

/** 正解した直後は cleared が次の問題を指すので、ヒントの印は持ち越さない */
export function checkpoint(state: Stage1State): Checkpoint {
  const { cleared, misses, hintsUsed, hinted, solved } = state;
  return { cleared, misses, hintsUsed, hinted: hinted && !solved };
}

/** 全問クリアして、結果の画面にいる */
export function isDone(state: Stage1State): boolean {
  const { cleared, solved } = state;
  return cleared === SIZE && !solved;
}

/** いま画面に出ている問題。結果の画面では undefined */
export function questionOf(state: Stage1State): Question | undefined {
  return QUESTIONS[at(state)];
}

/** 何問目か。1から数える */
export function numberOf(state: Stage1State): number {
  return at(state) + 1;
}

export function pick(state: Stage1State, word: string): Stage1State {
  const { picks } = state;
  const mode = open(state)?.mode;
  return { ...state, picks: mode ? PLACE[mode](picks, word) : picks };
}

/** 枠を空にして、入れた言葉を戻す */
export function unslot(state: Stage1State, index: number): Stage1State {
  const { picks } = state;
  return { ...state, picks: open(state) ? emptied(picks, index) : picks };
}

export function hint(state: Stage1State): Stage1State {
  return open(state) ? counted(state) : state;
}

export function submit(state: Stage1State): Stage1State {
  const question = open(state);
  return question ? judge(state, question) : state;
}

/** 次の問題へ。6問目のあとは結果の画面になる */
export function next(state: Stage1State): Stage1State {
  const { cleared, misses, hintsUsed, solved } = state;
  return solved ? { ...start(cleared), misses, hintsUsed } : state;
}

/** 答え合わせができる状態か */
export function ready(state: Stage1State): boolean {
  const { picks } = state;
  const mode = open(state)?.mode;
  return mode ? READY[mode](picks) : false;
}

export function chosen(state: Stage1State, word: string): boolean {
  const { picks } = state;
  return picks.includes(word);
}

export function message(state: Stage1State): FeedbackMessage | null {
  const { note, attempts } = state;
  const question = questionOf(state);
  return question ? NOTES[note](question, attempts) : null;
}

export function mainLabel(state: Stage1State): string {
  const { cleared, solved } = state;
  return solved ? NEXT_LABEL[step(cleared)] : '確認する';
}

export function gateNote(state: Stage1State): string {
  const { cleared, solved } = state;
  return solved ? NEXT_NOTE[step(cleared)] : '正解すると、次の問題が開きます';
}

/** いま見ている問題の番号。正解したあとは、まだその問題が出ている */
function at(state: Stage1State): number {
  const { cleared, solved } = state;
  return solved ? cleared - 1 : cleared;
}

function step(cleared: number): Step {
  return cleared === SIZE ? 'end' : 'more';
}

function start(cleared: number): Stage1State {
  return { ...FRESH, cleared, misses: 0, hintsUsed: 0, picks: blanks(cleared) };
}

/** 枠に入れる問題なら、枠の数だけ空を並べる */
function blanks(at: number): Picks {
  const board = QUESTIONS[at]?.board;
  return board?.kind === 'fill' ? board.slots.map(() => BLANK) : [];
}

/** いま操作できる問題。正解したあとと結果の画面では undefined */
function open(state: Stage1State): Question | undefined {
  const { solved, cleared } = state;
  return solved ? undefined : QUESTIONS[cleared];
}

function judge(state: Stage1State, question: Question): Stage1State {
  return ready(state) ? decide(state, question) : state;
}

function decide(state: Stage1State, question: Question): Stage1State {
  return correct(state, question) ? solve(state) : miss(state);
}

function correct(state: Stage1State, question: Question): boolean {
  const { picks } = state;
  const { mode, answer } = question;
  return SAME[mode](picks, answer);
}

function solve(state: Stage1State): Stage1State {
  const { cleared } = state;
  return { ...state, cleared: cleared + 1, solved: true, note: 'ok' };
}

function miss(state: Stage1State): Stage1State {
  const { misses, attempts } = state;
  return { ...state, misses: misses + 1, attempts: attempts + 1, note: 'wrong' };
}

/** ヒントは問題ごとに1回だけ数える */
function counted(state: Stage1State): Stage1State {
  const { hinted, hintsUsed } = state;
  return { ...state, hinted: true, note: 'hint', hintsUsed: hintsUsed + (hinted ? 0 : 1) };
}

function placed(picks: Picks, word: string): Picks {
  const index = picks.indexOf(BLANK);
  return index < 0 ? picks : picks.map((pick, spot) => (spot === index ? word : pick));
}

function emptied(picks: Picks, index: number): Picks {
  return picks.map((pick, spot) => (spot === index ? BLANK : pick));
}

function toggled(picks: Picks, word: string): Picks {
  const left = picks.filter((pick) => pick !== word);
  return left.length < picks.length ? left : [...picks, word];
}

function sorted(words: Picks): string {
  return [...words].sort().join('|');
}

function wrongLines(question: Question, tries: number): readonly string[] {
  const { wrong, wrong2 } = question;
  return tries >= 2 ? [wrong, wrong2] : [wrong];
}
