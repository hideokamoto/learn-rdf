import { stageOf } from '../stages';

export type ShareResult = ClearShare | Stage2Share | LessonShare;

type ClearStage = 'tut' | 's1';
export type LessonStage = 's3' | 's4';

interface ClearShare {
  readonly stage: ClearStage;
}

interface Stage2Share {
  readonly stage: 's2';
  readonly hits: number;
}

interface LessonShare {
  readonly stage: LessonStage;
  readonly q1: number;
  readonly q3: number;
}

interface ShareFacts {
  readonly path: string;
  readonly score: string;
  readonly stageName: string;
  readonly stageTitle: string;
  readonly summary: string;
}

const PUBLIC_BASE = 'https://hideokamoto.github.io/learn-rdf';

export function sharePath(result: ShareResult): string {
  return factsOf(result).path;
}

export function shareUrl(result: ShareResult): string {
  return `${PUBLIC_BASE}${sharePath(result)}`;
}

export function shareTitle(result: ShareResult): string {
  const facts = factsOf(result);
  return `${facts.score} | ${facts.stageName}`;
}

export function shareDescription(result: ShareResult): string {
  const facts = factsOf(result);
  return `${facts.stageTitle}。${facts.summary}`;
}

export function sharePostText(result: ShareResult): string {
  const facts = factsOf(result);
  return `RDFチュートリアル ${facts.stageName}で${facts.score}！ #RDFチュートリアル`;
}

export function xShareUrl(result: ShareResult): string {
  const params = new URLSearchParams({ text: sharePostText(result), url: shareUrl(result) });
  return `https://x.com/intent/tweet?${params.toString()}`;
}

function factsOf(result: ShareResult): ShareFacts {
  return { ...textFacts(result), ...pathFacts(result) };
}

function textFacts(result: ShareResult): Omit<ShareFacts, 'path'> {
  return { ...stageFacts(stageKeyOf(result)), score: scoreText(result) };
}

function stageKeyOf(result: ShareResult) {
  return result.stage;
}

function stageFacts(stage: ShareResult['stage']) {
  const info = stageOf(stage);
  return { stageName: info.name, stageTitle: info.title, summary: info.summary };
}

type ShareKind = 'hits' | 'lesson' | 'clear';
type ResultReader = (result: ShareResult) => string;

const SCORE_TEXT: Readonly<Record<ShareKind, ResultReader>> = {
  hits: (result) => `予想的中 ${(result as Stage2Share).hits}/6`,
  lesson: (result) => lessonText(result as LessonShare),
  clear: (result) => finishText(result.stage),
};

const SCORE_PATH: Readonly<Record<ShareKind, ResultReader>> = {
  hits: (result) => `/${(result as Stage2Share).hits}`,
  lesson: (result) => `/${(result as LessonShare).q1}-${(result as LessonShare).q3}`,
  clear: () => '',
};

function scoreText(result: ShareResult): string {
  return SCORE_TEXT[kindOf(result)](result);
}

function scorePath(result: ShareResult): string {
  return SCORE_PATH[kindOf(result)](result);
}

function kindOf(result: ShareResult): ShareKind {
  return hasHits(result) ? 'hits' : lessonOrClear(result);
}

function lessonOrClear(result: ShareResult): ShareKind {
  return hasLesson(result) ? 'lesson' : 'clear';
}

function hasHits(result: ShareResult): boolean {
  return 'hits' in result;
}

function hasLesson(result: ShareResult): boolean {
  return 'q1' in result;
}

function lessonText(result: LessonShare): string {
  return `1問目 ${result.q1}/7・3問目一発 ${result.q3}/7`;
}

function finishText(stage: string): string {
  return stage === 'tut' ? '全6ステップ完了' : '全6項目クリア';
}

function pathFacts(result: ShareResult): Pick<ShareFacts, 'path'> {
  return { path: `/share/${stageKeyOf(result)}${scorePath(result)}/` };
}
