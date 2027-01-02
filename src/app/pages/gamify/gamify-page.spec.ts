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
  expect(['app-rush-game', 'app-collection-game', 'app-dungeon-game'].every((selector) => fixture.nativeElement.querySelector(selector))).toBe(true);
});

it('選んでいないゲームはhiddenで隠す', () => {
  const fixture = render();
  fixture.componentInstance.select('collection');
  fixture.detectChanges();
  expect([fixture.nativeElement.querySelector('app-rush-game')?.hidden, fixture.nativeElement.querySelector('app-collection-game')?.hidden]).toEqual([true, false]);
});

it('ダンジョンの地図には宝箱までの必須ルートが5本描かれる', () => {
  expect(render().nativeElement.querySelectorAll('.edge')).toHaveLength(5);
});
