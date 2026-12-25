// 旧版の STAGES / FINAL から lesson-gen/gen.mjs が作った。手で直さない
import { DATA_LABELS, TTL_LABEL, type LessonItem } from '../lesson-item';

export const TYPED_LITERAL: LessonItem = {
  title: '「12」は、2以上に入る？',
  concept: '型つきリテラル',
  code: '"2"^^xsd:integer（数）≠ "2"（文字）',
  lead: '猫たちの年齢です。入力した人によって、<b>数として入れたり、文字として入れたり</b>しています。「」で囲んであるのが文字、囲んでいないのが数です。',
  data: [
    {
      label: DATA_LABELS[0],
      rows: [
        {
          subject: { label: 'アオ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '「2」（文字）', kind: 'literal' },
        },
        {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '年齢',
          object: { label: '2（数）', kind: 'literal' },
        },
        {
          subject: { label: 'ソラ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '「12」（文字）', kind: 'literal' },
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
  query: '質問：年齢が2以上の猫は？',
  note: '年齢の条件は「2以上」です。条件で絞る仕組みそのものは、次の項目で扱います。',
  q1: 'この質問を実行したら、誰が残りますか。文字の「12」のソラはどうなりますか。',
  q1Options: [
    {
      text: 'アオ・リン・ソラ・ミケが残る。見た目が数字なら比べられるから',
      why: '見た目が数字でも、文字として入っていると数の比べはできません。',
    },
    {
      text: 'リンとミケだけが残る。ソラの「12」は文字なので比べられずに落ちる',
      why: 'そのとおりです。',
    },
    {
      text: '誰も残らない。文字が混ざっていると質問全体がエラーになるから',
      why: 'エラーにはなりません。比べられないものだけが条件から落ちます。',
    },
  ],
  q1Correct: 1,
  answer: [
    '残るのはリン（2 数）とミケ（6 数）の2匹です。',
    'ソラは12歳でも、年齢が文字の「12」なので出てきません。アオの「2」（文字）も同じ理由で落ちます。',
    'ユキ（1 数）は、数として比べられたうえで2未満なので落ちます。',
  ],
  why: [
    '数の条件は、数にしか効きません。文字の「12」は大きさ比べの土俵に乗れないので、条件から落ちます。',
    '落ちた理由が2種類あります。ユキは「条件に合わない」、アオとソラは「比べること自体ができない」です。結果の一覧だけ見ると、区別がつきません。',
    '後で計算や比較ができるかどうかは、保存する時点で値に種類が付いているかで決まります。',
  ],
  contrastTitle: '比べると：年齢を全部、数に揃えてから実行したら',
  contrast: [
    'アオ（2 数）、リン（2 数）、ソラ（12 数）、ミケ（6 数）の4匹が残ります。ユキ（1 数）は2未満で落ちます。',
    '質問は変えていません。変わったのは値の種類だけです。',
  ],
  contrastNote: 'データが嘘なのではなく、値の種類が揃っていないだけです。',
  need: '年齢のような値に種類を付けて、後で大小比較や計算ができるようにしたい。',
  q2Lead:
    'ソラとアオが正しく残るようにしてみます。操作を選ぶと、質問の結果がどう変わるかを見せます。',
  q2Before: ['質問：年齢が2以上の猫は？', '結果：リン、ミケ（アオとソラは文字なので落ちた）'],
  q2Prompt: 'どの操作をしますか。',
  actions: [
    {
      text: '文字の「12」を「12歳」に書き換える',
      result: ['質問：年齢が2以上の猫は？', '結果：リン、ミケ（ソラは依然として落ちる）'],
      feedback:
        '「12歳」はさらに文字らしくなるだけで、数の比べはできません。問題は見た目ではなく、値の種類です。',
    },
    {
      text: '年齢を全部「数」の種類に揃える',
      result: [
        '質問：年齢が2以上の猫は？',
        '結果：アオ（2）、リン（2）、ソラ（12）、ミケ（6）',
        'ユキ（1）は2未満で落ちる',
      ],
      feedback:
        '質問は変えていないのに、結果が正しくなりました。値の種類を揃えるのは、データを作る・受け取る側の仕事です。',
    },
    {
      text: '質問のたびに、文字を数に変換する指示を書き足す',
      result: [
        '質問：年齢が2以上の猫は？',
        '結果：アオ、リン、ソラ、ミケ（変換できた分だけ）',
        'ただし質問ごとに変換を書き続ける羽目になり、変換できない値があるとそこで落ちる',
      ],
      feedback:
        '変換で逃げることはできますが、質問のたびに書き足すことになります。保存する時点で種類を付けておくのが本筋です。',
    },
  ],
  actionCorrect: 1,
  solved:
    '値に「数」という種類を付けて保存すると、大小比較や計算の対象になる。文字のままでは、見た目が数字でも比べられない。',
  termIntro:
    '値に種類を付けたものを型つきリテラルと呼びます。数としての2は "2"^^xsd:integer と書き、文字としての "2" とは別のものです。書き方の約束として、数値をそのまま 2 と書くと整数の型が付きます。日付なら "2023-04-01"^^xsd:date のように書きます。',
  q3: '"8"^^xsd:integer は、どちらと同じ扱いになりますか。',
  q3Options: [
    {
      text: '文字の「8」と同じで、数の条件では比べられない',
      why: '違います。^^xsd:integer が付いているので、整数として扱われます。',
    },
    {
      text: '数の8と同じで、5以上かどうか比べられる',
      why: '2問目で「数」の種類に揃えたのと同じ状態です。見た目の書き方が違うだけで、型が付いています。',
    },
    {
      text: 'どちらとも違う第3のもので、比べることも表示することもできない',
      why: 'そんなことはありません。型が付いた値は、表示も比較もできます。',
    },
  ],
  q3Correct: 1,
  recap: '数の条件は数にしか効かない。文字として入った値は、見た目が数字でも比べられずに落ちる。',
  final: {
    note: '矢印の本数は変わっていません。変わったのは値の種類で、アオとソラの年齢が文字から数に直りました。このグラフに「年齢2以上」を聞くと、アオ・リン・ソラ・ミケが残ります。',
    graph: [
      {
        triple: {
          subject: { label: 'アオ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '2（数）', kind: 'literal' },
        },
        kind: 'added',
      },
      {
        triple: {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '年齢',
          object: { label: '2（数）', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ソラ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '12（数）', kind: 'literal' },
        },
        kind: 'added',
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
    ttlLabel: TTL_LABEL,
    ttl: `@prefix ex: <https://example.com/> .

ex:アオ ex:年齢 2 .
ex:リン ex:年齢 2 .
ex:ソラ ex:年齢 12 .
ex:ミケ ex:年齢 6 .
ex:ユキ ex:年齢 1 .`,
    queryLabel: '質問',
    query: '',
    ttlNote:
      '囲みのない 2 や 12 は、"2"^^xsd:integer（整数）の略記です。文字だった "2" や "12" はもう残っていません。',
  },
};
