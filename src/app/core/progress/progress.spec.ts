import { TestBed } from '@angular/core/testing';
import { Progress } from './progress';

const KEY = 'rdf-tutorial:v1';

beforeEach(() => localStorage.clear());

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
