import { TestBed } from '@angular/core/testing';
import { afterEach, expect, it, vi } from 'vitest';
import { RushGame } from './rush-game';
import { startRush } from './rush-session';

function render() {
  const fixture = TestBed.createComponent(RushGame);
  fixture.detectChanges();
  return fixture;
}

function startedFixture() {
  vi.useFakeTimers();
  vi.setSystemTime(1000);
  const fixture = render();
  fixture.componentInstance.start();
  return fixture;
}

function pauseAndResume(component: RushGame): void {
  component.pauseIfInactive(false);
  component.resumeIfActive(true, true, false);
}

afterEach(() => vi.useRealTimers());

it('STARTで時間制限バーが出る', () => {
  const fixture = render();
  fixture.componentInstance.start();
  fixture.detectChanges();
  expect(fixture.nativeElement.querySelector('.timer')).not.toBeNull();
  fixture.destroy();
});

it('非アクティブ化ではタイマーを止める', () => {
  const fixture = render();
  fixture.componentInstance.start();
  fixture.componentInstance.pauseIfInactive(false);
  expect(fixture.componentInstance.timer).toBe(0);
  fixture.destroy();
});

it('進むほど制限時間が短くなる', () => {
  const fixture = render();
  fixture.componentInstance.state.set({ ...startRush(), index: 5 });
  fixture.componentInstance.startTurn();
  expect(fixture.componentInstance.turnMs).toBe(2100);
  fixture.destroy();
});

it('タブ復帰時は残り時間を引き継ぐ', () => {
  const fixture = startedFixture();
  vi.setSystemTime(2100);
  pauseAndResume(fixture.componentInstance);
  expect(fixture.componentInstance.timeLeft()).toBe(58);
  fixture.destroy();
});
