import { Component, DestroyRef, inject, signal } from '@angular/core';
import { IonButton } from '@ionic/angular';
import { Progress } from '../../core/progress/progress';

const DISARM_AFTER = 5000;

/** 進み具合の消去。アーティファクトでは confirm() が出せないので、2回押して確かめる */
@Component({
  selector: 'app-reset-button',
  imports: [IonButton],
  template: `
    <ion-button
      [fill]="armed() ? 'solid' : 'clear'"
      [color]="armed() ? 'danger' : 'medium'"
      (click)="press()"
    >
      {{ armed() ? 'もう一度押すと、全ステージの進み具合を消します' : '進み具合を消して最初から' }}
    </ion-button>
  `,
})
export class ResetButton {
  readonly progress = inject(Progress);
  readonly armed = signal(false);
  timer = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  press(): void {
    const act = this.armed() ? () => this.reset() : () => this.arm();
    act();
  }

  arm(): void {
    this.armed.set(true);
    this.timer = window.setTimeout(() => this.armed.set(false), DISARM_AFTER);
  }

  reset(): void {
    clearTimeout(this.timer);
    this.armed.set(false);
    this.progress.reset();
  }
}
