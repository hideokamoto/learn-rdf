import { TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular';
import { StageFrame } from './stage-frame';

beforeEach(() => {
  Element.prototype.scrollTo ??= vi.fn();
  TestBed.configureTestingModule({ providers: [{ provide: NavController, useValue: {} }] });
});

function render(): HTMLElement {
  const fixture = TestBed.createComponent(StageFrame);
  fixture.componentRef.setInput('stage', 's2');
  fixture.detectChanges();
  return fixture.nativeElement;
}

it('次の問題で戻る先は、貼り付く左の列の外にある', () => {
  const top = render().querySelector('[data-anchor="top"]')!;
  expect(top.closest('.story')).toBeNull();
  expect(top.querySelector('[data-anchor="story"]')).not.toBeNull();
});
