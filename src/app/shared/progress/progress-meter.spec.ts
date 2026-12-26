import { TestBed } from '@angular/core/testing';
import { ProgressMeter } from './progress-meter';

function render(done: number, total: number): HTMLElement {
  const fixture = TestBed.createComponent(ProgressMeter);
  fixture.componentRef.setInput('view', { label: '項目 2 / 7', detail: '問 1 / 3', done, total });
  fixture.detectChanges();
  return fixture.nativeElement;
}

it('位置の言葉と、全体の数だけの区切りを出す', () => {
  const host = render(1, 7);
  expect(host.textContent).toContain('項目 2 / 7 問 1 / 3');
  expect(host.querySelectorAll('i')).toHaveLength(7);
  expect(host.querySelectorAll('i.done')).toHaveLength(1);
  expect(host.querySelectorAll('i.now')).toHaveLength(1);
});

it('全部終えたら、区切りは全部埋まる', () => {
  const host = render(7, 7);
  expect(host.querySelectorAll('i.done')).toHaveLength(7);
  expect(host.querySelectorAll('i.now')).toHaveLength(0);
});
