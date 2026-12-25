import { Component, input } from '@angular/core';
import { Block } from '../stage2-text';
import { ChainView } from './chain-view';

/** 教材の文章・図・道を、データのとおりに並べる */
@Component({
  selector: 'app-prose',
  imports: [ChainView],
  styleUrl: './prose-view.css',
  template: `
    @for (block of blocks(); track $index) {
      @if (block.lines; as lines) {
        <div [class]="block.tone">
          @for (row of lines; track $index) {
            <p>
              @for (span of row.spans; track $index) {
                <span [class]="span.tone">{{ span.text }}</span>
              }
            </p>
          }
        </div>
      }
      @if (block.panels; as panels) {
        <div class="panels" [class.pair]="panels.length > 1">
          @for (panel of panels; track $index) {
            <div class="panel" [class.merged]="panel.merged">
              @if (panel.heading) {
                <h3>{{ panel.heading }}</h3>
              }
              @for (row of panel.rows; track $index) {
                <app-chain [class.added]="row.added" [chain]="row" />
              }
            </div>
          }
        </div>
      }
      @if (block.chain; as chain) {
        <app-chain [chain]="chain" />
      }
    }
  `,
})
export class ProseView {
  readonly blocks = input.required<readonly Block[]>();
}
