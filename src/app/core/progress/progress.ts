import { computed, inject, Service, Signal, signal } from '@angular/core';
import { Checkpoint, EMPTY_RECORD, parseRecord, ProgressRecord } from './progress-record';
import { ProgressStorage } from './progress-storage';
import { STAGE_KEYS, StageKey } from './stage-key';

/** 進み具合の唯一の持ち主。各ステージはここから続きを受け取り、進んだらここへ書く */
@Service()
export class Progress {
  readonly storage = inject(ProgressStorage);
  readonly record = signal<ProgressRecord>(parseRecord(this.storage.read()));
  /** 読み込み・やり直しの時点の続き。書き込みでは変わらず、変わったらステージは最初から組み直す */
  readonly origin = signal(this.record().at);

  readonly left = computed(() => STAGE_KEYS.filter((key) => !this.isDone(key)));
  readonly hasStarted = computed(() => STAGE_KEYS.some((key) => this.isStarted(key)));

  isDone(key: StageKey): boolean {
    return this.record().done[key] === true;
  }

  isStarted(key: StageKey): boolean {
    return this.record().started[key] === true;
  }

  originOf(key: StageKey): Signal<Checkpoint> {
    return computed(() => this.origin()[key] ?? NOTHING);
  }

  start(key: StageKey): void {
    this.update((record) => ({ ...record, started: { ...record.started, [key]: true } }));
  }

  save(key: StageKey, checkpoint: Checkpoint): void {
    this.update((record) => ({ ...record, at: { ...record.at, [key]: checkpoint } }));
  }

  finish(key: StageKey): void {
    this.update((record) => ({ ...record, done: { ...record.done, [key]: true } }));
  }

  /** そのステージだけ最初から。クリア済みの印は残す */
  restart(key: StageKey): void {
    this.save(key, {});
    this.origin.update((origin) => ({ ...origin, [key]: {} }));
  }

  reset(): void {
    this.update(() => EMPTY_RECORD);
    this.origin.set(Object.fromEntries(STAGE_KEYS.map((key) => [key, {}])));
  }

  update(change: (record: ProgressRecord) => ProgressRecord): void {
    this.record.update(change);
    this.storage.write(JSON.stringify(this.record()));
  }
}

const NOTHING: Checkpoint = {};
