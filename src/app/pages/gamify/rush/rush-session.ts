export type RushTone = 'none' | 'ok' | 'ng' | 'timeout';

export interface RushQuestion {
  readonly subject: string;
  readonly object: string;
  readonly answer: string;
  readonly choices: readonly string[];
  readonly lesson: string;
}

export const RUSH_QUESTIONS: readonly RushQuestion[] = [
  { subject: 'ねずみ', object: 'ケーキ', answer: '食べる', choices: ['飛ぶ', '食べる', '読む'], lesson: '主語・述語・目的語の3つで1つの文になる' },
  { subject: 'ミケ', object: 'ねずみ', answer: '追いかける', choices: ['返信する', '印刷する', '追いかける'], lesson: '関係を表す言葉が述語になる' },
  { subject: 'ミケ', object: '京都', answer: '住む', choices: ['支払う', '住む', '起動する'], lesson: 'もの・ひとのあいだの線がグラフになる' },
  { subject: '京都', object: '日本', answer: '含まれる', choices: ['変換する', '削除する', '含まれる'], lesson: '名前のあるもの同士は矢印でつながる' },
  { subject: 'ねこ', object: '動物', answer: '種類', choices: ['種類', '音量', '価格'], lesson: '分類も同じトリプルで書ける' },
  { subject: '動物', object: '生きもの', answer: '上位', choices: ['真逆', '上位', '複製'], lesson: '上位の関係から、書いていない文を導ける' },
  { subject: 'チューリップ', object: '植物', answer: '種類', choices: ['送信', '煮沸', '種類'], lesson: '同じ述語を続けて当てるほどコンボが伸びる' },
  { subject: '植物', object: '生きもの', answer: '上位', choices: ['所有', '上位', '逆行'], lesson: '繰り返しの反射が、RDFの語彙を体に入れる' },
];

export interface RushState {
  readonly index: number;
  readonly score: number;
  readonly combo: number;
  readonly bestCombo: number;
  readonly lives: number;
  readonly hits: number;
  readonly misses: number;
  readonly lastTone: RushTone;
  readonly lastGain: number;
  readonly finished: boolean;
}

export function startRush(): RushState {
  return { index: 0, score: 0, combo: 0, bestCombo: 0, lives: 3, hits: 0, misses: 0, lastTone: 'none', lastGain: 0, finished: false };
}

export function rushPrompt(state: RushState): RushQuestion | undefined {
  return state.finished ? undefined : RUSH_QUESTIONS[state.index];
}

export function rushFever(state: RushState): boolean {
  return state.combo >= 3;
}

export function answerRush(state: RushState, choice: string, bonus: number): RushState {
  const question = rushPrompt(state);
  return question ? judgeRush(state, question, choice, bonus) : state;
}

export function timeoutRush(state: RushState): RushState {
  return rushPrompt(state) ? missedRush(state, 'timeout') : state;
}

function judgeRush(state: RushState, question: RushQuestion, choice: string, bonus: number): RushState {
  return choice === question.answer ? correctRush(state, bonus) : missedRush(state, 'ng');
}

function correctRush(state: RushState, bonus: number): RushState {
  const combo = state.combo + 1;
  const index = state.index + 1;
  const feverBonus = state.combo >= 2 ? 50 : 0;
  const gain = 100 + cleanBonus(bonus) + feverBonus;
  return { ...state, index, combo, bestCombo: Math.max(state.bestCombo, combo), score: state.score + gain, hits: state.hits + 1, lastTone: 'ok', lastGain: gain, finished: rushFinished(index, state.lives) };
}

function missedRush(state: RushState, tone: RushTone): RushState {
  const lives = state.lives - 1;
  const index = state.index + 1;
  return { ...state, index, lives, combo: 0, misses: state.misses + 1, lastTone: tone, lastGain: 0, finished: rushFinished(index, lives) };
}

function cleanBonus(bonus: number): number {
  return Math.max(0, Math.min(150, Math.round(bonus)));
}

function rushFinished(index: number, lives: number): boolean {
  return index >= RUSH_QUESTIONS.length || lives <= 0;
}

export function rushRank(state: RushState): string {
  return rankFor(state.hits, state.lives);
}

function rankFor(hits: number, lives: number): string {
  return hits === RUSH_QUESTIONS.length && lives === 3 ? 'S' : rankBelowPerfect(hits);
}

function rankBelowPerfect(hits: number): string {
  return hits >= 6 ? 'A' : rankLow(hits);
}

function rankLow(hits: number): string {
  return hits >= 4 ? 'B' : 'C';
}
