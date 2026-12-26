import { Term, Triple } from '../../../../shared/triple/triple';

export interface Star {
  readonly subject: Term;
  readonly branches: readonly Triple[];
}

/** 主語が1つの前提は図にもする。それ以外は文の一覧だけを見せる */
export function premiseStar(rows: readonly Triple[]): Star | null {
  const subjects = subjectsOf(rows);
  return subjects.length === 1 ? starOf(rows) : null;
}

function subjectsOf(rows: readonly Triple[]): readonly string[] {
  return [...new Set(rows.map((row) => row.subject.label))];
}

function starOf(branches: readonly Triple[]): Star {
  const [{ subject }] = branches;
  return { subject, branches };
}
