const QUERY = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

/** 動きを減らす設定か。途中で切り替わることがあるので、動かす直前に聞く */
export function prefersReducedMotion(): boolean {
  return QUERY?.matches ?? false;
}
