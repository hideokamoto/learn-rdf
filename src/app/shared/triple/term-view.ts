import { Component, input } from '@angular/core';
import { Term } from './triple';

@Component({
  selector: 'app-term',
  styleUrl: './term-view.css',
  template: `<span [class]="term().kind" [class.lit]="lit()">{{ term().label }}</span>`,
})
export class TermView {
  readonly term = input.required<Term>();
  /** 重なった点など、目を向けてほしいとき */
  readonly lit = input(false);
}
