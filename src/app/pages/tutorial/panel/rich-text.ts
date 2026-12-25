import { Component, input } from '@angular/core';
import { Phrase } from '../tutorial-steps';

/** 役割で色を変えながら、1つの文を続けて見せる */
@Component({
  selector: 'app-rich',
  styleUrl: './rich-text.css',
  template: `@for (part of parts(); track $index) {
    <span [class]="part.ink">{{ part.text }}</span>
  }`,
})
export class RichText {
  readonly parts = input.required<readonly Phrase[]>();
}
