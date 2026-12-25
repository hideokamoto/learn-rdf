export const STAGE_KEYS = ['tut', 's1', 's2', 's3', 's4'] as const;

export type StageKey = (typeof STAGE_KEYS)[number];
