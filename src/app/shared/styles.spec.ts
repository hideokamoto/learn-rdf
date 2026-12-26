import styles from '../../styles.css' with { loader: 'text' };

const token = (name: string): string => new RegExp(`${name}:\\s*([^;]+);`).exec(styles)?.[1] ?? '';

it('パターン2の地と主色を使う', () => {
  expect(token('--ion-background-color')).toContain('#e9ecf3');
  expect(token('--ion-color-primary')).toContain('#27346a');
});

it('もの・ひとは青、関係は茶、値は紫、正解は緑', () => {
  expect(token('--ion-color-secondary')).toContain('#1d4ed8');
  expect(token('--app-verb')).toContain('#a94a08');
  expect(token('--ion-color-tertiary')).toContain('#6d28d9');
  expect(token('--ion-color-success')).toContain('#15803d');
});

it('画面の幅は1つだけ', () => {
  expect(token('--page-width')).toBe('1280px');
  expect(styles).not.toContain('--page-wide');
});
