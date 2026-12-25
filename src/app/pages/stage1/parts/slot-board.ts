import { Component, input, output } from '@angular/core';
import { IonButton } from '@ionic/angular';
import { GraphView } from '../../../shared/graph/graph-view';
import { WordButton } from '../../../shared/quiz/word-button';
import { FillBoard, Slot } from '../stage1-data';
import { CatFaceView } from './cat-face';

/** 言葉カードを押して、枠に順に入れる問題。枠を押すと戻る */
@Component({
  selector: 'app-slot-board',
  imports: [IonButton, GraphView, WordButton, CatFaceView],
  styleUrl: './slot-board.css',
  template: `
    @if (board().graph; as graph) {
      <div class="frame"><app-graph [graph]="graph" /></div>
    }
    <div [class]="'line ' + board().layout">
      @if (board().lead; as lead) {
        <span class="fixed">{{ lead }}</span>
      }
      @for (slot of board().slots; track slot.aria; let spot = $index) {
        @if (slot.before; as before) {
          <span class="link">{{ before }}</span>
        }
        <div [class]="'cell ' + (slot.tone ?? 'plain')">
          @if (slot.face; as face) {
            <app-cat-face [face]="face" />
          }
          @if (slot.name; as name) {
            <p class="who">{{ name }}</p>
          }
          @if (slot.where; as where) {
            <p class="where">{{ where }}</p>
          }
          <ion-button
            fill="outline"
            [class.filled]="filled(spot)"
            [attr.aria-label]="label(slot, spot)"
            [disabled]="locked()"
            (click)="clear.emit(spot)"
          >
            <span class="slot-text">{{ text(slot, spot) }}</span>
          </ion-button>
          @if (slot.cap; as cap) {
            <p class="cap">
              {{ cap }}
              <small>{{ slot.note }}</small>
            </p>
          }
        </div>
      }
      @if (board().cap; as cap) {
        <p class="line-cap">{{ cap }}</p>
      }
    </div>
    <div class="bank">
      <p class="bank-name">{{ board().bank }}</p>
      @for (card of board().cards; track card.word) {
        <app-word-button
          [tone]="card.tone"
          [disabled]="locked() || used(card.word)"
          (choose)="choose.emit(card.word)"
        >
          {{ card.text }}
        </app-word-button>
      }
    </div>
  `,
})
export class SlotBoard {
  readonly board = input.required<FillBoard>();
  readonly picks = input.required<readonly string[]>();
  readonly locked = input(false);
  readonly choose = output<string>();
  readonly clear = output<number>();

  word(spot: number): string {
    const picks = this.picks();
    return picks[spot] ?? '';
  }

  filled(spot: number): boolean {
    return this.word(spot) !== '';
  }

  text(slot: Slot, spot: number): string {
    const { empty } = slot;
    return this.word(spot) || empty;
  }

  /** 読み上げ名は旧版のまま。入れた言葉は後ろに足す */
  label(slot: Slot, spot: number): string {
    const { aria } = slot;
    const word = this.word(spot);
    return word ? `${aria}：${word}` : aria;
  }

  used(word: string): boolean {
    return this.picks().includes(word);
  }
}
