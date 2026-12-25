// 旧版の STAGES / FINAL から lesson-gen/gen.mjs が作った。手で直さない
import type { LessonItem } from './lesson-item';
import { SUBCLASS } from './stage4/subclass';
import { DOMAIN_RANGE } from './stage4/domain-range';
import { TRANSITIVE } from './stage4/transitive';
import { INVERSE } from './stage4/inverse';
import { SYMMETRIC } from './stage4/symmetric';
import { SHACL } from './stage4/shacl';
import { ONTOLOGY } from './stage4/ontology';

export const STAGE4_ITEMS: readonly LessonItem[] = [
  SUBCLASS,
  DOMAIN_RANGE,
  TRANSITIVE,
  INVERSE,
  SYMMETRIC,
  SHACL,
  ONTOLOGY,
];
