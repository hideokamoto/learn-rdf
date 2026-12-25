import { LessonKey } from '../lesson-key';
import type { LessonItem } from './lesson-item';
import { STAGE3_ITEMS } from './stage3-items';
import { STAGE4_ITEMS } from './stage4-items';

/** ステージ3と4。進み方は同じで、違うのは中身のこれだけ */
export const LESSONS: Readonly<Record<LessonKey, readonly LessonItem[]>> = {
  s3: STAGE3_ITEMS,
  s4: STAGE4_ITEMS,
};

/** ステージの冒頭に置く紹介文。ステージ4では、推論が働いているという前提を先に伝える */
export const INTROS: Readonly<Record<LessonKey, string>> = {
  s3: '名前が分からない、言葉の印がない、数が文字になっている、情報が欠けている。揃っていない記録を、勝手に埋めたり消したりせずに扱う回です。',
  s4: 'データそのものは変えずに、「言葉の意味」のルールを足していきます。ルールをたどって新しい文を導く仕組み（推論）が働いているものとします。書かれていない文が「導ける」のはそのためです。',
};
