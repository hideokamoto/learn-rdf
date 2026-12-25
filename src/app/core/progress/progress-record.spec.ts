import { clampInt, EMPTY_RECORD, parseRecord } from './progress-record';

it('公開済みの版が保存した形を、そのまま読める', () => {
  const saved = '{"done":{"tut":true},"started":{"tut":true},"at":{"s1":{"cleared":2}}}';
  const record = parseRecord(saved);
  expect(record.done.tut).toBe(true);
  expect(record.at.s1).toEqual({ cleared: 2 });
});

it.each([null, '', 'こわれた', 'null', '[]', '7'])(
  '読めない保存データ %s は空として扱う',
  (text) => {
    const { done, at } = parseRecord(text);
    expect(Object.values(done)).not.toContain(true);
    expect(at.s1).toEqual({});
  },
);

it('一部だけ壊れていたら、そこだけ空に戻す', () => {
  const record = parseRecord('{"done":7,"started":{"s2":"yes"},"at":{"s2":3,"s3":{"step":4}}}');
  expect(record.started.s2).toBe(false);
  expect(record.at.s2).toEqual({});
  expect(record.at.s3).toEqual({ step: 4 });
});

it.each([
  [3, 3],
  ['4', 4],
  [2.9, 2],
  [99, 6],
  [-1, 0],
  ['x', 0],
  [undefined, 0],
  [{ toString: null }, 0],
])('%s は 0〜6 の整数 %s になる', (value, expected) => {
  expect(clampInt(value, 0, 6)).toBe(expected);
});

it('空の記録には、どのステージもない', () => {
  expect(EMPTY_RECORD).toEqual({ done: {}, started: {}, at: {} });
});
