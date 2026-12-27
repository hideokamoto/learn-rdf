import { Component, computed, inject } from '@angular/core';
import { Scroller } from '../../../core/browser/scroller';
import { CompletionCard } from '../../../shared/completion/completion-card';
import { CheckList } from '../../../shared/quiz/check-list';
import { FINAL_MESSAGES, LEARNED, QUESTIONS } from '../stage2-data';
import { Stage2Store } from '../stage2-store';

/** 全部終えたあとの画面。的中の数と、名前の付いた6つを並べる */
@Component({
  selector: 'app-finish-card',
  imports: [CompletionCard, CheckList],
  styleUrl: './finish-card.css',
  template: `
    <app-completion-card stage="s2" anchor="heading" [share]="share()" (again)="again()">
      <p class="score">
        予想的中 <b>{{ hits() }}</b> / {{ total }}
      </p>
      <p class="message">{{ message() }}</p>
      <app-check-list [items]="learned" />
    </app-completion-card>
  `,
})
export class FinishCard {
  readonly store = inject(Stage2Store);
  readonly scroller = inject(Scroller);
  readonly learned = LEARNED;
  readonly total = QUESTIONS.length;

  readonly hits = computed(() => this.store.session().hits);
  readonly message = computed(() => FINAL_MESSAGES[this.hits()]);
  readonly share = computed(() => ({ stage: 's2' as const, hits: this.hits() }));

  again(): void {
    this.store.restart();
    this.scroller.enter('heading');
  }
}
