import { TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular';
import { StageKey } from '../../core/progress/stage-key';
import { stageOf } from '../../core/stages';
import { CompletionCard } from './completion-card';

beforeEach(() => {
  localStorage.clear();
  TestBed.configureTestingModule({ providers: [{ provide: NavController, useValue: {} }] });
});

function render(stage: StageKey, other?: StageKey): HTMLElement {
  const fixture = TestBed.createComponent(CompletionCard);
  fixture.componentRef.setInput('stage', stage);
  fixture.componentRef.setInput('other', other && stageOf(other));
  fixture.detectChanges();
  return fixture.nativeElement;
}

it('クリアの見出しは1つで、次のステージを案内する', () => {
  const host = render('s1');
  expect(host.querySelectorAll('h2')).toHaveLength(1);
});

it('行き先とやり直しは、同じ画面にまとまっている', () => {
  const text = render('s1').textContent;
  for (const label of ['ステージ1 クリア', 'ステージ2へ', 'もう一度やる', 'ホームへ']) {
    expect(text).toContain(label);
  }
});

it('最後のステージでは、指定されたもう片方を案内する', () => {
  expect(render('s4', 's3').textContent).toContain('ステージ3へ');
});

it('共有結果があるとき、X投稿ボタンを出す', () => {
  const fixture = shareFixture();
  fixture.detectChanges();
  expect(fixture.nativeElement.textContent).toContain('Xで結果をシェア');
  expect(fixture.componentInstance.xShare()).toContain('x.com/intent/tweet');
});

function shareFixture() {
  const fixture = TestBed.createComponent(CompletionCard);
  fixture.componentRef.setInput('stage', 's2');
  fixture.componentRef.setInput('share', { stage: 's2', hits: 4 });
  return fixture;
}
