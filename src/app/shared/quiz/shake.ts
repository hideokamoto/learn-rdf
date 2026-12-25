import { Directive, effect, ElementRef, inject, input } from '@angular/core';
import { prefersReducedMotion } from '../../core/browser/motion';

const FRAMES = [
  { translate: '0' },
  { translate: '-5px' },
  { translate: '5px' },
  { translate: '0' },
];

/** 数が増えるたびに首を振る。0 のときと、動きを減らす設定のときは動かない */
@Directive({ selector: '[appShake]' })
export class Shake {
  readonly appShake = input.required<number>();
  readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    effect(() => {
      if (this.appShake() > 0 && !prefersReducedMotion()) {
        this.host.nativeElement.animate(FRAMES, { duration: 280 });
      }
    });
  }
}
