import { Triple } from '../../../shared/triple/triple';

/** 文に付ける印。もとから／足した・直した／ルール／導ける */
export type LineKind = 'base' | 'added' | 'rule' | 'inferred';

/** 解き終わったあとのグラフの1行。文1つと、その文がどこから来たか */
export interface GraphLine {
  readonly triple: Triple;
  readonly kind: LineKind;
}

/** 前提として見せる文のかたまり。項目によっては2つある */
export interface DataBlock {
  readonly label: string;
  readonly rows: readonly Triple[];
}

/** 1問目・3問目の選択肢。why は選んだ直後に出す理由 */
export interface Choice {
  readonly text: string;
  readonly why: string;
}

/** 2問目の操作。押すと result が「いまの状態」と入れ替わる */
export interface LessonAction {
  readonly text: string;
  readonly result: readonly string[];
  readonly feedback: string;
}

/** 3問目を解いたあとに見せる、出来上がったグラフと .ttl の姿 */
export interface LessonFinal {
  readonly note: string;
  readonly graph: readonly GraphLine[];
  readonly ttlLabel: string;
  readonly ttl: string;
  readonly queryLabel: string;
  /** 空なら質問は見せない */
  readonly query: string;
  readonly ttlNote: string;
}

/** 1項目＝3問。旧版の STAGES[k].steps[i] と FINAL[k-i] を合わせたもの */
export interface LessonItem {
  readonly title: string;
  readonly concept: string;
  readonly code: string;
  /** <b> が入るので innerHTML で出す。自前の固定データ */
  readonly lead: string;
  readonly data: readonly DataBlock[];
  /** 空なら質問の枠を出さない */
  readonly query: string;
  /** 空なら補足を出さない */
  readonly note: string;
  readonly q1: string;
  readonly q1Options: readonly Choice[];
  readonly q1Correct: number;
  readonly answer: readonly string[];
  readonly why: readonly string[];
  readonly contrastTitle: string;
  readonly contrast: readonly string[];
  readonly contrastNote: string;
  readonly need: string;
  readonly q2Lead: string;
  readonly q2Before: readonly string[];
  readonly q2Prompt: string;
  readonly actions: readonly LessonAction[];
  /** 正しい操作の番号。正しい操作はどの項目でもちょうど1つ */
  readonly actionCorrect: number;
  readonly solved: string;
  readonly termIntro: string;
  readonly q3: string;
  readonly q3Options: readonly Choice[];
  readonly q3Correct: number;
  readonly recap: string;
  readonly final: LessonFinal;
}

/** 印の呼び名 */
export const KIND_LABELS: Readonly<Record<LineKind, string>> = {
  base: 'もとから',
  added: '足した・直した',
  rule: 'ルール',
  inferred: '導ける',
};

/** 凡例に並べる順（旧版と同じ） */
export const KIND_ORDER: readonly LineKind[] = ['base', 'added', 'rule', 'inferred'];

/** 見出しを書かなかった項目に使う既定（旧版と同じ） */
export const DATA_LABELS = ['いま書かれているデータ', 'もう1つのデータ'] as const;

/** .ttl の見出しの既定（旧版と同じ） */
export const TTL_LABEL = 'Turtle（.ttl）で書くと';
