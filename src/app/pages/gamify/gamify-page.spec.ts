import { TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular';
import { GamifyPage } from './gamify-page';

beforeEach(() => {
  TestBed.configureTestingModule({ providers: [{ provide: NavController, useValue: {} }] });
});

function render() {
  const fixture = TestBed.createComponent(GamifyPage);
  fixture.detectChanges();
  return fixture;
}

it('タブを切り替えても3つのゲームはDOMに残る', () => {
  const fixture = render();
  fixture.componentInstance.select('dungeon');
  fixture.detectChanges();
  expect(['app-rush-game', 'app-gacha-game', 'app-dungeon-game'].every((selector) => fixture.nativeElement.querySelector(selector))).toBe(true);
});

it('選んでいないゲームはhiddenで隠す', () => {
  const fixture = render();
  fixture.componentInstance.select('collection');
  fixture.detectChanges();
  expect([fixture.nativeElement.querySelector('[data-game-panel="rush"]')?.hidden, fixture.nativeElement.querySelector('[data-game-panel="collection"]')?.hidden]).toEqual([true, false]);
});

it('選んでいないゲームを隠すCSSが注入される', () => {
  render();
  const css = [...document.querySelectorAll('style')].map((style) => style.textContent).join('\n');
  expect(css).toContain('[data-game-panel][hidden]');
});

it('ダンジョンは最初の敵に3枚のスキルカードを出す', () => {
  expect(render().nativeElement.querySelectorAll('.skill')).toHaveLength(3);
});

it('ガチャは引くためのマシンを最初から表示する', () => {
  expect(render().nativeElement.querySelector('.pull')).not.toBeNull();
});

it('ラッシュはSTART前に時間を消費しない開始画面を出す', () => {
  const fixture = render();
  expect(fixture.nativeElement.querySelector('.start-screen')).not.toBeNull();
  expect(fixture.nativeElement.querySelector('.timer')).toBeNull();
});
