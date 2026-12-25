import { Component, input } from '@angular/core';

export type FeedbackTone = 'ok' | 'ng' | 'hint';

export interface FeedbackMessage {
  readonly tone: FeedbackTone;
  readonly title?: string;
  readonly lines: readonly string[];
}

/** 操作への返事。空のときも置いておくと、出た瞬間に読み上げられる */
@Component({
  selector: 'app-feedback',
  styleUrl: './feedback.css',
  template: `
    <div role="status">
      @if (message(); as message) {
        <div [class]="'box ' + message.tone">
          @if (message.title) {
            <strong>{{ message.title }}</strong>
          }
          @for (line of message.lines; track line) {
            <p>{{ line }}</p>
          }
        </div>
      }
    </div>
  `,
})
export class Feedback {
  readonly message = input<FeedbackMessage | null>(null);
}
