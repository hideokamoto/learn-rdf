import { STAGE_KEYS, StageKey } from './stage-key';

/** 1つのステージの「続きの位置」。中身の形は各ステージが決め、読むときに検査する */
export type Checkpoint = Readonly<Record<string, unknown>>;

type Flags = Readonly<Partial<Record<StageKey, boolean>>>;
type Checkpoints = Readonly<Partial<Record<StageKey, Checkpoint>>>;

export interface ProgressRecord {
  readonly done: Flags;
  readonly started: Flags;
  readonly at: Checkpoints;
}

export const EMPTY_RECORD: ProgressRecord = { done: {}, started: {}, at: {} };

/** 保存データは信用しない。壊れていたら、その部分だけ空に戻す */
export function parseRecord(text: string | null): ProgressRecord {
  const { done, started, at } = asObject(parseJson(text ?? 'null'));
  return { done: parseFlags(done), started: parseFlags(started), at: parseCheckpoints(at) };
}

export function clampInt(value: unknown, min: number, max: number): number {
  const integer = Math.floor(typeof value === 'object' ? NaN : Number(value));
  return integer >= min ? Math.min(integer, max) : min;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function asObject(value: unknown): Checkpoint {
  return typeof value === 'object' && value !== null ? (value as Checkpoint) : {};
}

function parseFlags(value: unknown): Flags {
  const flags = asObject(value);
  return Object.fromEntries(STAGE_KEYS.map((key) => [key, flags[key] === true]));
}

function parseCheckpoints(value: unknown): Checkpoints {
  const checkpoints = asObject(value);
  return Object.fromEntries(STAGE_KEYS.map((key) => [key, asObject(checkpoints[key])]));
}
