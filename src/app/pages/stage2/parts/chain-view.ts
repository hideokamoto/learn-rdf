import { Component, input } from '@angular/core';
import { TermView } from '../../../shared/triple/term-view';
import { Chain } from '../stage2-text';

/** 点と矢印の並び。文1つも、たどった道も、同じ形で出す */
@Component({
  selector: 'app-chain',
  imports: [TermView],
  styleUrl: './chain-view.css',
  template: `
    @for (spot of chain().spots; track $index) {
      @if ($index) {
        <span [class]="chain().joint">{{ chain().links[$index - 1] }}</span>
      }
      <app-term [term]="spot" [lit]="!!spot.lit" />
    }
    @if (chain().tail) {
      <span class="tail">{{ chain().tail }}</span>
    }
  `,
})
export class ChainView {
  readonly chain = input.required<Chain>();
}
