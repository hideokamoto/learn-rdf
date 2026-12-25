// 旧版の STAGES / FINAL から lesson-gen/gen.mjs が作った。手で直さない
import { DATA_LABELS, type LessonItem } from '../lesson-item';

export const FILTER_QUERY: LessonItem = {
  title: '一覧から、条件に合うものだけ残したい',
  concept: 'FILTER',
  code: 'FILTER (?age >= 3)',
  lead: '猫と年齢の一覧です。年齢は全部、数として入っています（前の項目で揃えた状態です）。依頼は<b>「3歳以上の猫だけの一覧」</b>です。',
  data: [
    {
      label: DATA_LABELS[0],
      rows: [
        {
          subject: { label: 'アオ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '2（数）', kind: 'literal' },
        },
        {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '年齢',
          object: { label: '4（数）', kind: 'literal' },
        },
        {
          subject: { label: 'ソラ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '12（数）', kind: 'literal' },
        },
        {
          subject: { label: 'ミケ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '6（数）', kind: 'literal' },
        },
        {
          subject: { label: 'ユキ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '1（数）', kind: 'literal' },
        },
      ],
    },
  ],
  query: 'いまの質問：猫と年齢を全部出す',
  note: '',
  q1: 'いまの質問のままでは、何が困りますか。',
  q1Options: [
    { text: '3歳未満のアオとユキも混ざって出るので、目で選ぶしかない', why: 'そのとおりです。' },
    {
      text: '年齢が消えて、猫の名前だけが出る',
      why: '年齢は出ます。困るのは、条件に合わないものまで出ることです。',
    },
    { text: '猫が重複して何度も出る', why: '重複はしません。全員が1回ずつ出ます。' },
  ],
  q1Correct: 0,
  answer: [
    '5匹全員が出ます。3歳未満のアオ（2）とユキ（1）も混ざります。',
    '依頼は「3歳以上だけ」なので、条件に合わない答えを取り除く仕組みが要ります。',
  ],
  why: [
    '質問はまず「猫と年齢の組」を全部集めます。そこから条件で絞る段階が別に必要です。',
    '年齢に数の型が付いているからこそ、条件で比べられます。前の項目とつながっています。',
  ],
  contrastTitle: '比べると：年齢が文字のままだったら',
  contrast: [
    '条件を置いても、文字の年齢は比べられずに落ちます。',
    '条件で絞る仕組みと、値の型は、両方揃って初めて効きます。',
  ],
  contrastNote: '絞り込みは「集める」と「取り除く」の2段階で考えます。',
  need: '集めた答えの中から、条件に合わないものを取り除いて残したい。',
  q2Lead: '3歳以上だけが残るようにしてみます。操作を選ぶと、一覧がどう変わるかを見せます。',
  q2Before: ['一覧：アオ（2）、リン（4）、ソラ（12）、ミケ（6）、ユキ（1）'],
  q2Prompt: 'どの操作をしますか。',
  actions: [
    {
      text: '年齢の小さい順に並べ替える',
      result: ['一覧：ユキ（1）、アオ（2）、リン（4）、ミケ（6）、ソラ（12）'],
      feedback: '並びは変わりましたが、誰も減っていません。並べ替えと絞り込みは別の仕事です。',
    },
    {
      text: '「年齢5歳以上」の門を置く',
      result: ['一覧：ソラ（12）、ミケ（6）'],
      feedback:
        '門そのものは効いています。ただし条件が依頼と違い、4歳のリンまで落ちました。門の条件を依頼に合わせてください。',
    },
    {
      text: '「年齢3歳以上」の門を置く',
      result: ['一覧：リン（4）、ソラ（12）、ミケ（6）'],
      feedback:
        '条件に合わないアオとユキが取り除かれ、3歳以上だけが残りました。門の条件を変えれば、残る顔ぶれも変わります。',
    },
  ],
  actionCorrect: 2,
  solved:
    '条件の門を置くと、条件に合わない答えが取り除かれる。門の条件を変えると、結果の顔ぶれが変わる。',
  termIntro:
    '条件の門を FILTER と書きます。SPARQLという質問の言語で、たとえば ?cat ex:age ?age . FILTER (?age >= 3) のように書きます。?cat は各猫、?age はその猫の年齢の置き場所、>= 3 は「3以上」という意味です。まず猫と年齢の組を集め、FILTER で条件に合わないものを取り除きます。',
  q3: '「5歳以上の猫だけ残す」条件として正しいのはどれですか。',
  q3Options: [
    {
      text: 'FILTER (?age = 5)',
      why: 'それは「ちょうど5歳だけ」です。5歳より上の猫まで落ちてしまいます。',
    },
    {
      text: 'FILTER (?cat >= 5)',
      why: '比べる相手が違います。条件は猫そのものではなく、年齢（?age）に対して書きます。',
    },
    {
      text: 'FILTER (?age >= 5)',
      why: '2問目で置いた門の条件を5に変えた形です。年齢が5以上の組だけが残ります。',
    },
  ],
  q3Correct: 2,
  recap:
    'FILTER は条件に合わない答えを取り除く門。条件は値に対して書き、数の比較は型の付いた数にしか効かない。',
  final: {
    note: 'グラフ自体は1本も変わっていません。FILTER はグラフを書き換えるものではなく、質問の側に置く門です。変わったのは質問で、その結果としてリン・ソラ・ミケだけが残ります。',
    graph: [
      {
        triple: {
          subject: { label: 'アオ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '2（数）', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '年齢',
          object: { label: '4（数）', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ソラ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '12（数）', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ミケ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '6（数）', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ユキ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '1（数）', kind: 'literal' },
        },
        kind: 'base',
      },
    ],
    ttlLabel: 'データ（.ttl）— 変わっていない',
    ttl: `@prefix ex: <https://example.com/> .

ex:アオ ex:年齢 2 .
ex:リン ex:年齢 4 .
ex:ソラ ex:年齢 12 .
ex:ミケ ex:年齢 6 .
ex:ユキ ex:年齢 1 .`,
    queryLabel: '質問（SPARQL）— 変わったのはこちら',
    query: `PREFIX ex: <https://example.com/>

SELECT ?cat ?age
WHERE {
  ?cat ex:年齢 ?age .
  FILTER (?age >= 3)
}`,
    ttlNote:
      '?cat は各猫、?age はその猫の年齢の置き場所です。まず猫と年齢の組を全部集め、FILTER (?age >= 3) で3歳未満の組を取り除きます。',
  },
};
