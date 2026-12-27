import { Component, output } from '@angular/core';
import { CompletionCard } from '../../../shared/completion/completion-card';
import { CheckList } from '../../../shared/quiz/check-list';
import { FINISH_ITEMS, FINISH_NOTE, FINISH_TITLE } from '../tutorial-steps';

/** おわり画面。講義をやり直さず、やったことだけを並べる */
@Component({
  selector: 'app-finish-panel',
  imports: [CompletionCard, CheckList],
  template: `
    <app-completion-card stage="tut" [heading]="title" [share]="share" (again)="again.emit()">
      <app-check-list [items]="items" />
      <p>{{ note }}</p>
    </app-completion-card>
  `,
})
export class FinishPanel {
  readonly again = output();
  readonly share = { stage: 'tut' } as const;
  readonly title = FINISH_TITLE;
  readonly items = FINISH_ITEMS;
  readonly note = FINISH_NOTE;
}
