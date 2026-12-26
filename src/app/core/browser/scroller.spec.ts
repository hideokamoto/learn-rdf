import { TestBed } from '@angular/core/testing';
import { Scroller } from './scroller';

const PAGE = `<ion-router-outlet><div class="ion-page"><div data-anchor="story"></div></div></ion-router-outlet>`;

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  document.body.innerHTML = PAGE;
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

function scrolledStory(): Element {
  const story = document.querySelector('[data-anchor="story"]')!;
  Object.defineProperty(story, 'scrollTop', { value: 300, writable: true });
  return story;
}

it('次の問題へ切り替えたら、左の列の中のスクロールも先頭へ戻す', () => {
  const story = scrolledStory();
  TestBed.inject(Scroller).enter('heading');
  TestBed.tick();
  expect(story.scrollTop).toBe(0);
});
