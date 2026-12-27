import { expect, it } from 'vitest';
import { sharePath, sharePostText, shareTitle, shareUrl, xShareUrl } from './share';

it('ステージ2の結果を共有URLへ入れる', stage2Urls);
it('ステージ3の2つの得点を共有URLへ入れる', lessonUrls);
it('X intentへ投稿文と共有URLを入れる', xIntent);

function stage2Urls(): void {
  const result = { stage: 's2', hits: 4 } as const;
  expect([sharePath(result), shareUrl(result)]).toEqual([
    '/share/s2/4/',
    'https://hideokamoto.github.io/learn-rdf/share/s2/4/',
  ]);
}

function lessonUrls(): void {
  const result = { stage: 's3', q1: 5, q3: 4 } as const;
  expect([sharePath(result), shareTitle(result), sharePostText(result)]).toEqual([
    '/share/s3/5-4/',
    '1問目 5/7・3問目一発 4/7 | ステージ3',
    'RDFチュートリアル ステージ3で1問目 5/7・3問目一発 4/7！ #RDFチュートリアル',
  ]);
}

function xIntent(): void {
  expectIntentFacts(new URL(xShareUrl({ stage: 's2', hits: 4 })));
}

function expectIntentFacts(intent: URL): void {
  expectIntentTarget(intent);
  expectIntentText(intent);
}

function expectIntentTarget(intent: URL): void {
  expect([intent.origin, intent.pathname, intent.searchParams.get('url')]).toEqual(['https://x.com', '/intent/tweet', 'https://hideokamoto.github.io/learn-rdf/share/s2/4/']);
}

function expectIntentText(intent: URL): void {
  expect(intent.searchParams.get('text')).toBe('RDFチュートリアル ステージ2で予想的中 4/6！ #RDFチュートリアル');
}
