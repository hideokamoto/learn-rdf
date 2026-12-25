// 旧版の STAGES / FINAL から lesson-gen/gen.mjs が作った。手で直さない
import type { LessonItem } from './lesson-item';
import { BLANK_NODE } from './stage3/blank-node';
import { LANGUAGE_TAG } from './stage3/language-tag';
import { TYPED_LITERAL } from './stage3/typed-literal';
import { FILTER_QUERY } from './stage3/filter';
import { OPTIONAL_QUERY } from './stage3/optional';
import { SAME_AS } from './stage3/same-as';
import { ALL_TOGETHER } from './stage3/all-together';

export const STAGE3_ITEMS: readonly LessonItem[] = [
  BLANK_NODE,
  LANGUAGE_TAG,
  TYPED_LITERAL,
  FILTER_QUERY,
  OPTIONAL_QUERY,
  SAME_AS,
  ALL_TOGETHER,
];
