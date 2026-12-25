import { TermKind } from '../../shared/triple/triple';

/** 文章の中の強調。mark は蛍光ペン、bold は太字、big は答えの大きな文字 */
export type Tone = 'mark' | 'bold' | 'big';

export interface Span {
  readonly text: string;
  readonly tone?: Tone;
}

/** 文章1行。強調の切れ目で区切る */
export interface Line {
  readonly spans: readonly Span[];
}

/** say は本文、note は小さい注記、answer は答え、derive は導出の1手 */
export type ProseTone = 'say' | 'note' | 'answer' | 'derive';

/** 文や道に並ぶ点。lit は、重なって1つになった点のように目を向けてほしいもの */
export interface Spot {
  readonly label: string;
  readonly kind: TermKind;
  readonly lit?: boolean;
}

/** predicate は「—」と「→」を添える。arrow は書いたまま出す */
export type Joint = 'predicate' | 'arrow';

/** 点と矢印の並び。文（主語—述語→目的語）も、たどった道も同じ形 */
export interface Chain {
  readonly spots: readonly Spot[];
  /** 点と点のあいだの言葉。spots より1つ少ない */
  readonly links: readonly string[];
  readonly joint: Joint;
  /** 新しく足した文として目立たせる */
  readonly added?: boolean;
  /** 行き先が無い行の、代わりの注記 */
  readonly tail?: string;
}

export interface Panel {
  readonly heading?: string;
  /** 重ねたあと・直したあとの図 */
  readonly merged?: boolean;
  readonly rows: readonly Chain[];
}

/** 画面に出す1かたまり。文章・図・道のどれか1つを持つ */
export interface Block {
  readonly tone?: ProseTone;
  readonly lines?: readonly Line[];
  readonly panels?: readonly Panel[];
  readonly chain?: Chain;
}

type Piece = string | Span;

const spansOf = (pieces: readonly Piece[]): readonly Span[] => pieces.map(spanOf);

const spanOf = (piece: Piece): Span => (typeof piece === 'string' ? { text: piece } : piece);

export const mark = (text: string): Span => ({ text, tone: 'mark' });

export const bold = (text: string): Span => ({ text, tone: 'bold' });

export const big = (text: string): Span => ({ text, tone: 'big' });

export const line = (...pieces: Piece[]): Line => ({ spans: spansOf(pieces) });

export const say = (...pieces: Piece[]): Block => ({ tone: 'say', lines: [line(...pieces)] });

export const note = (...pieces: Piece[]): Block => ({ tone: 'note', lines: [line(...pieces)] });

export const answer = (...lines: Line[]): Block => ({ tone: 'answer', lines });

export const derive = (...lines: Line[]): Block => ({ tone: 'derive', lines });

export const cat = (label: string): Spot => ({ label, kind: 'cat' });

export const person = (label: string): Spot => ({ label, kind: 'person' });

export const place = (label: string): Spot => ({ label, kind: 'place' });

export const thing = (label: string): Spot => ({ label, kind: 'thing' });

export const value = (label: string): Spot => ({ label, kind: 'literal' });

export const unnamed = (label: string): Spot => ({ label, kind: 'unknown' });

/** 重なって1つになった点 */
export const snap = (spot: Spot): Spot => ({ ...spot, lit: true });

/** 文1つ。「主語 —述語→ 目的語」 */
export const triple = (subject: Spot, predicate: string, object: Spot): Chain => ({
  spots: [subject, object],
  links: [predicate],
  joint: 'predicate',
});

/** 新しく足した文 */
export const addition = (chain: Chain): Chain => ({ ...chain, added: true });

/** 行き先が書かれていない文 */
export const lacking = (subject: Spot, tail: string): Chain => ({
  spots: [subject],
  links: [],
  joint: 'predicate',
  tail,
});

/** たどった道。矢印の言葉は書いたまま出す */
export const trail = (spots: readonly Spot[], links: readonly string[]): Block => ({
  chain: { spots, links, joint: 'arrow' },
});

export const panels = (list: readonly Panel[]): Block => ({ panels: list });

export const panel = (rows: readonly Chain[]): Block => panels([{ rows }]);

export const merged = (rows: readonly Chain[], heading?: string): Block =>
  panels([{ rows, heading, merged: true }]);
