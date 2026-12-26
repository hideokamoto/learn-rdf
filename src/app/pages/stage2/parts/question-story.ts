import { Component, input } from '@angular/core';
import { IonCard } from '@ionic/angular';
import { Question } from '../stage2-data';
import { ProseView } from './prose-view';

/** 問題の状況。広い画面では左に残る */
@Component({
  selector: 'app-question-story',
  imports: [IonCard, ProseView],
  styleUrl: './question-story.css',
  template: `
    <ion-card>
      <div class="card-body">
        <h2 tabindex="-1" data-anchor="heading">{{ question().title }}</h2>
        <app-prose [blocks]="question().intro" />
      </div>
    </ion-card>
  `,
})
export class QuestionStory {
  readonly question = input.required<Question>();
}
