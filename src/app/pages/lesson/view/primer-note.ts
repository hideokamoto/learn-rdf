import { Component } from '@angular/core';
import { IonAccordion, IonAccordionGroup, IonItem } from '@ionic/angular';
import { TripleView } from '../../../shared/triple/triple-view';
import { Triple } from '../../../shared/triple/triple';

const SAMPLE: Triple = {
  subject: { label: 'モモ', kind: 'thing' },
  predicate: '飼い主',
  object: { label: 'Aさん', kind: 'thing' },
};

/** ステージの初めに置く、文の読み方の約束 */
@Component({
  selector: 'app-primer-note',
  imports: [IonAccordionGroup, IonAccordion, IonItem, TripleView],
  styleUrl: './primer-note.css',
  template: `
    <ion-accordion-group>
      <ion-accordion value="primer">
        <ion-item slot="header">
          <span class="summary">文の読み方（このステージでの約束）</span>
        </ion-item>
        <div slot="content" class="body">
          <app-triple [triple]="sample" />
          <ul>
            <li>
              文は3つの部品です。左が「誰・何について」（主語）、真ん中が関係（述語）、右が相手や値（目的語）。上の文は「モモの飼い主はAさん」と読みます。
            </li>
            <li>
              右側が「」で囲まれていたら、文字の値です。数が右側に来ることもあり、そのときは「3（数）」のように囲まずに書きます。どちらでもなければ、別の点（ものや人）です。
            </li>
            <li>
              <code>ex:モモ</code>
              のような書き方は名前札（ID）です。「世界でおなじもの」を指す主張になります。
            </li>
            <li>新しい書き方が出てくる項目では、使う前にその項目の中で読み方を約束します。</li>
          </ul>
        </div>
      </ion-accordion>
    </ion-accordion-group>
  `,
})
export class PrimerNote {
  readonly sample = SAMPLE;
}
