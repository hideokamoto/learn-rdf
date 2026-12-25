import { Component, input } from '@angular/core';

/** 体験した直後に名前を付けるカード。説明文は中に書く */
@Component({
  selector: 'app-concept-card',
  styleUrl: './concept-card.css',
  template: `
    <p class="label">いまやったことの名前</p>
    <h3>{{ term() }}</h3>
    <ng-content />
  `,
})
export class ConceptCard {
  readonly term = input.required<string>();
}
