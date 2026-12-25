import { Service, signal } from '@angular/core';

/** 公開済みの版と同じキー。変えると、利用者の進み具合が消える */
const KEY = 'rdf-tutorial:v1';

/** localStorage の窓口。プライベートモードなどで使えない環境でも、教材は動かす */
@Service()
export class ProgressStorage {
  /** いま保存できているか。書き込むたびに、その結果へ合わせる */
  readonly available = signal(probe());

  read(): string | null {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  }

  write(text: string): void {
    this.available.set(tryWrite(KEY, text));
  }
}

function probe(): boolean {
  return tryWrite(`${KEY}:test`, '1') && tryRemove(`${KEY}:test`);
}

function tryWrite(key: string, text: string): boolean {
  return succeeds(() => localStorage.setItem(key, text));
}

function tryRemove(key: string): boolean {
  return succeeds(() => localStorage.removeItem(key));
}

function succeeds(action: () => void): boolean {
  try {
    action();
    return true;
  } catch {
    return false;
  }
}
