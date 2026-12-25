import { Checkpoint, clampInt } from '../../core/progress/progress-record';
import { STEPS, Tile, TOTAL, turnHint, TutorialStep, WordTask } from './tutorial-steps';

/** いま解いている問題の途中経過。done は正しく進んだ数、missed は押して外したボタンの番号 */
export interface Attempt {
  readonly done: number;
  readonly missed: readonly number[];
  readonly hint: string;
}

export interface TutorialState {
  /** 0〜5 が各ステップ、6 がおわり画面 */
  readonly step: number;
  readonly attempt: Attempt;
}

const FRESH: Attempt = { done: 0, missed: [], hint: '' };
const NO_TASK: WordTask = { caps: [], tiles: [], want: [], sameKindHint: '' };

/** 保存データは信用しない。範囲外なら最初から */
export function resume(saved: Checkpoint): TutorialState {
  return { step: clampInt(saved['step'], 0, TOTAL), attempt: FRESH };
}

export function stepAt(step: number): TutorialStep | null {
  return STEPS[step] ?? null;
}

/** ステップ1だけが言葉を並べる。ほかのステップは選ぶだけ */
export function taskAt(step: number): WordTask {
  return stepAt(step)?.build ?? NO_TASK;
}

/** そのステップを解いたと言えるまでに必要な、正しい操作の数 */
function neededAt(step: number): number {
  return Math.max(taskAt(step).want.length, 1);
}

export function isSolved(state: TutorialState): boolean {
  const { step, attempt } = state;
  return step < TOTAL && attempt.done >= neededAt(step);
}

/** 次へ。おわり画面を越えて進むことはない */
export function forward(state: TutorialState): TutorialState {
  const { step } = state;
  return { step: Math.min(step + 1, TOTAL), attempt: FRESH };
}

/** ステップ2〜6。正解なら進み、外したら理由が出る */
export function pickOption(state: TutorialState, index: number): TutorialState {
  const { step } = state;
  const option = STEPS[step].options[index];
  return option.correct ? advance(state) : stumble(state, index, option.hint);
}

/** ステップ1。いま埋める枠に合う言葉だけが置ける */
export function placeWord(state: TutorialState, index: number): TutorialState {
  const { step, attempt } = state;
  const { tiles, want, caps, sameKindHint } = taskAt(step);
  const at = attempt.done;
  const hint = missHint(tiles[index], want[at], caps[at], sameKindHint);
  return tiles[index].word === want[at].word ? advance(state) : stumble(state, index, hint);
}

/** 直前に外したボタンだけが首を振る */
export function shakesAt(attempt: Attempt, index: number): number {
  const { missed } = attempt;
  return missed[missed.length - 1] === index ? missed.length : 0;
}

function missHint(tile: Tile, target: Tile, cap: string, sameKind: string): string {
  return tile.tone === target.tone ? sameKind : turnHint(cap);
}

function advance(state: TutorialState): TutorialState {
  const { attempt } = state;
  const done = attempt.done + 1;
  return { step: state.step, attempt: { ...attempt, done, hint: '' } };
}

function stumble(state: TutorialState, index: number, hint: string): TutorialState {
  const { attempt } = state;
  const missed = [...attempt.missed, index];
  return { step: state.step, attempt: { ...attempt, missed, hint } };
}
