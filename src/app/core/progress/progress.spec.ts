import { TestBed } from '@angular/core/testing';
import { Progress } from './progress';
import { ProgressStorage } from './progress-storage';

const KEY = 'rdf-tutorial:v1';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

it('保存した続きは、開き直すと読める', () => {
  TestBed.inject(Progress).save('s1', { cleared: 3 });
  TestBed.resetTestingModule();
  expect(TestBed.inject(Progress).originOf('s1')()).toEqual({ cleared: 3 });
});

it('途中の保存では、続きの起点は変わらない', () => {
  const progress = TestBed.inject(Progress);
  const origin = progress.originOf('s1');
  const before = origin();
  progress.save('s1', { cleared: 3 });
  expect(origin()).toBe(before);
});

it('やり直すと続きは消え、クリア済みの印は残る', () => {
  const progress = TestBed.inject(Progress);
  progress.finish('s1');
  progress.restart('s1');
  expect(progress.isDone('s1')).toBe(true);
  expect(JSON.parse(localStorage.getItem(KEY) ?? '').at.s1).toEqual({});
});

it('全部消すと、始める前に戻る', () => {
  const progress = TestBed.inject(Progress);
  progress.start('tut');
  progress.reset();
  expect(progress.hasStarted()).toBe(false);
  expect(progress.left()).toHaveLength(5);
});

it('読み取りを拒まれても、空の記録で始められる', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse);
  expect(TestBed.inject(Progress).hasStarted()).toBe(false);
});

it('書き込みを拒まれたら、保存できていないと分かる', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse);
  const progress = TestBed.inject(Progress);
  progress.start('tut');
  expect(progress.storage.available()).toBe(false);
});

it('途中で書き込めなくなっても、次に書ければ保存できている状態へ戻る', () => {
  const { storage } = TestBed.inject(Progress);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(refuse);
  const results = ['1回目', '2回目'].map((text) => written(storage, text));
  expect(results).toEqual([false, true]);
});

function written(storage: ProgressStorage, text: string): boolean {
  storage.write(text);
  return storage.available();
}

function refuse(): never {
  throw new DOMException('拒否', 'SecurityError');
}
