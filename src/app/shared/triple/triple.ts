/** 言葉の種類。色と形で見分ける。literal は値、blank は名札のない点、unknown はまだ分からないもの */
export type TermKind = 'thing' | 'cat' | 'person' | 'place' | 'literal' | 'blank' | 'unknown';

export interface Term {
  readonly label: string;
  readonly kind: TermKind;
}

/** 文1つ。主語・述語・目的語 */
export interface Triple {
  readonly subject: Term;
  readonly predicate: string;
  readonly object: Term;
}
