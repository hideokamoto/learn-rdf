import { Component, computed, input } from '@angular/core';
import { CatFace } from '../stage1-data';

/** 2匹の猫の顔。柄だけが違う。色はCSSの変数で持つ */
const PATCH: Readonly<Record<CatFace, string>> = {
  home: 'M32 16 a22 22 0 0 1 14 8 l-14 4 z',
  neighbor: 'M32 16 a22 22 0 0 0 -14 8 l14 4 z',
};

@Component({
  selector: 'app-cat-face',
  styleUrl: './cat-face.css',
  template: `
    <svg [class]="face()" viewBox="0 0 64 64" aria-hidden="true">
      <path class="ear-a" d="M14 26 L10 8 L28 16 Z" />
      <path class="ear-b" d="M50 26 L54 8 L36 16 Z" />
      <circle class="head" cx="32" cy="38" r="22" />
      <path class="patch" [attr.d]="patch()" />
      <circle class="eye" cx="24" cy="38" r="2.6" />
      <circle class="eye" cx="40" cy="38" r="2.6" />
      <path class="mouth" d="M29 46 q3 3 6 0" />
    </svg>
  `,
})
export class CatFaceView {
  readonly face = input.required<CatFace>();
  readonly patch = computed(() => PATCH[this.face()]);
}
