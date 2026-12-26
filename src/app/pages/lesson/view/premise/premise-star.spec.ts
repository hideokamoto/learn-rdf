import { Triple } from '../../../../shared/triple/triple';
import { premiseStar } from './premise-star';

const row = (subject: string, object: string): Triple => ({
  subject: { label: subject, kind: 'thing' },
  predicate: '飼い主の住所',
  object: { label: object, kind: 'literal' },
});

it('主語が1つの前提は、そこから枝が伸びる図になる', () => {
  const star = premiseStar([row('ミケ', '「大阪市」'), row('ミケ', '「尼崎市」')]);
  expect(star?.subject.label).toBe('ミケ');
  expect(star?.branches.map((branch) => branch.object.label)).toEqual(['「大阪市」', '「尼崎市」']);
});

it('主語が複数ある前提は、図にしない', () => {
  expect(premiseStar([row('ミケ', 'a'), row('モモ', 'b')])).toBeNull();
  expect(premiseStar([])).toBeNull();
});
