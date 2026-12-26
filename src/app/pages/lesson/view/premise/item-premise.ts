import { Component, computed, input } from '@angular/core';
import { IonCard } from '@ionic/angular';
import { TermView } from '../../../../shared/triple/term-view';
import { TripleView } from '../../../../shared/triple/triple-view';
import { LessonItem } from '../../content/lesson-item';
import { premiseStar } from './premise-star';

/** 項目の前提。広い画面では左に残り、主語が1つなら図で見せる */
@Component({
  selector: 'app-item-premise',
  imports: [IonCard, TripleView, TermView],
  styleUrl: './item-premise.css',
  template: `
    <ion-card data-anchor="premise">
      <div class="card-body">
        <p class="data-label">前提（この項目のあいだ使います）</p>
        <h2 tabindex="-1" data-anchor="item-title">{{ item().title }}</h2>
        <p class="lead" [innerHTML]="item().lead"></p>
        @for (block of blocks(); track block.label) {
          <div class="data-box" [class.drawn]="block.star">
            <p class="data-label">{{ block.label }}</p>
            @if (block.star; as star) {
              <div class="star">
                <app-term [term]="star.subject" />
                <ul>
                  @for (branch of star.branches; track $index) {
                    <li>
                      <span class="predicate">{{ branch.predicate }}</span>
                      <app-term [term]="branch.object" />
                    </li>
                  }
                </ul>
              </div>
            }
            <div class="rows">
              @for (row of block.rows; track $index) {
                <app-triple [triple]="row" />
              }
            </div>
          </div>
        }
        @if (item().query) {
          <p class="query">
            <code>{{ item().query }}</code>
          </p>
        }
        @if (item().note) {
          <p class="note">{{ item().note }}</p>
        }
      </div>
    </ion-card>
  `,
})
export class ItemPremise {
  readonly item = input.required<LessonItem>();
  readonly blocks = computed(() =>
    this.item().data.map((block) => ({ ...block, star: premiseStar(block.rows) })),
  );
}
