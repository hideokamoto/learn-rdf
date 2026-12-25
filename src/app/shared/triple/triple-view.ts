import { Component, input } from '@angular/core';
import { TermView } from './term-view';
import { Triple } from './triple';

/** 文1つを「主語 —述語→ 目的語」の形で見せる。後ろに添える印は中に書く */
@Component({
  selector: 'app-triple',
  imports: [TermView],
  styleUrl: './triple-view.css',
  template: `
    <app-term [term]="triple().subject" />
    <span class="predicate">{{ triple().predicate }}</span>
    <app-term [term]="triple().object" [lit]="lit()" />
    <ng-content />
  `,
})
export class TripleView {
  readonly triple = input.required<Triple>();
  /** 目的語に目を向けてほしいとき */
  readonly lit = input(false);
}
