// 旧版の STAGES / FINAL から lesson-gen/gen.mjs が作った。手で直さない
import { DATA_LABELS, type LessonItem } from '../lesson-item';

export const SHACL: LessonItem = {
  title: '自由なデータに、あとから検査を掛ける',
  concept: 'SHACL',
  code: 'sh:targetClass ex:猫 ／ sh:path ex:名前 ; sh:minCount 1 ／ sh:path ex:年齢 ; sh:minCount 1 ; sh:datatype xsd:integer',
  lead: '保護所の登録データです。リンの年齢は書かれていません。ソラの年齢は文字になっています。',
  data: [
    {
      label: DATA_LABELS[0],
      rows: [
        {
          subject: { label: 'アオ', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        {
          subject: { label: 'アオ', kind: 'thing' },
          predicate: '名前',
          object: { label: '「アオ」', kind: 'literal' },
        },
        {
          subject: { label: 'アオ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '4（数）', kind: 'literal' },
        },
        {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '名前',
          object: { label: '「リン」', kind: 'literal' },
        },
        {
          subject: { label: 'ソラ', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        {
          subject: { label: 'ソラ', kind: 'thing' },
          predicate: '名前',
          object: { label: '「ソラ」', kind: 'literal' },
        },
        {
          subject: { label: 'ソラ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '「6」（文字）', kind: 'literal' },
        },
      ],
    },
  ],
  query: '質問：リンの年齢は？／登録に問題のある猫は？',
  note: '',
  q1: 'いまのまま聞いたら、どうなりますか。困りごとは何ですか。',
  q1Options: [
    {
      text: 'リンの年齢は「分からない」だけで、問題のある猫も検出できない',
      why: 'そのとおりです。',
    },
    {
      text: 'リンは年齢が書かれていないので、自動で違反として挙がる',
      why: '挙がりません。書かれていないことは「分からない」だけで、違反とは言えません。',
    },
    {
      text: 'ソラの年齢は文字なので、自動で数に直される',
      why: '直されません。文字のまま残ります。',
    },
  ],
  q1Correct: 0,
  answer: [
    'リンの年齢は「分からない」が答えです。リンの年齢の文はありません。',
    '「年齢がない」とも「違反」とも言えません。ソラの年齢が文字であることも、問題として検出されません。',
  ],
  why: [
    '開いた世界では、書かれていないことは「ない」ことではありませんでした。推論は情報を増やす仕組みで、入力の正しさを止める仕組みではありません。',
    '業務では「名前が必須」「年齢は数」という決まりで検査したい場面があります。検査の決まりを書く場所が要ります。',
  ],
  contrastTitle: '比べると：推論のルールで年齢を補おうとしたら',
  contrast: [
    'ない値は導けません。推論は、書かれた文とルールから言えることを増やすだけです。',
    '検出したいのは「書かれていないこと」と「型が違うこと」で、これは検査の仕事です。',
  ],
  contrastNote: '推論と検証は役割が違います。混同しないことが重要です。',
  need: '必須項目や型の決まりを書いて、データが守れているか検査したい。',
  q2Lead: '問題のある猫を検出できるようにしてみます。操作を選ぶと、結果がどう変わるかを見せます。',
  q2Before: ['質問：登録に問題のある猫は？', '答え：検出できない（分からない、だけ）'],
  q2Prompt: 'どの操作をしますか。',
  actions: [
    {
      text: '年齢が書かれていない猫を、データから消す',
      result: ['リンがデータから消えた', '名前や毛の色など、他の情報まで失われた'],
      feedback: '消すのはやりすぎです。検査は報告するだけで、データを消したり直したりはしません。',
    },
    {
      text: '検査の決まり（対象は猫、名前は必須、年齢は数で必須）を置いて検査を通す',
      result: [
        '違反：リン ― 年齢が書かれていない（必須違反）',
        '違反：ソラ ― 年齢が文字になっている（型の違反）',
        'アオは違反なし。データ自体は1文字も変わっていない',
      ],
      feedback:
        '書かれていないことも型が違うことも、違反として一覧で報告されました。データは消されず、そのまま残っています。',
    },
    {
      text: '推論のルールで、リンの年齢を導けるようにする',
      result: ['質問：リンの年齢は？', '答え：依然として分からない（ない値は導けない）'],
      feedback: '推論では、書かれていない値を生み出せません。検出は検査の仕事です。',
    },
  ],
  actionCorrect: 1,
  solved:
    '検査の中では、必須項目が書かれていないことも型が違うことも違反になる。世界の側では「分からない」のままで、データ自体は変わらない。開いた世界と閉じた検査は両立する。',
  termIntro:
    'データの形に対する検査ルールを、データとは別に書く仕組みを SHACL と呼びます。対象（sh:targetClass ex:猫）、必須項目（sh:path ex:名前 ; sh:minCount 1）、型（sh:path ex:年齢 ; sh:datatype xsd:integer）などを決めて、違反を一覧で報告させられます。',
  q3: '同じ検査（名前必須、年齢は数で必須）に、ユキ（種類は猫、名前なし、年齢2（数））を掛けたら？',
  q3Options: [
    {
      text: '違反なし。年齢が揃っているから',
      why: '名前が必須なので、名前がない時点で違反です。項目ごとに判定されます。',
    },
    {
      text: 'ユキのデータが消される',
      why: '検査は報告するだけで、データを消したり直したりはしません。2問目のリンも消えませんでした。',
    },
    {
      text: '名前の必須違反になる',
      why: '2問目で見たとおりです。年齢が揃っていても、名前の必須違反は別に挙がります。',
    },
  ],
  q3Correct: 2,
  recap:
    '検査の中では、必須項目が書かれていないことも型が違うことも違反になる。データ自体は変わらない。',
  final: {
    note: 'データのグラフは1本も変わっていません。足されたのは、データとは別の「検査の決まり」のグラフです。この決まりで検査すると、リン（年齢が書かれていない）とソラ（年齢が文字）が違反として報告されます。報告されるだけで、データは消されたり直されたりしません。',
    graph: [
      {
        triple: {
          subject: { label: 'アオ', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'アオ', kind: 'thing' },
          predicate: '名前',
          object: { label: '「アオ」', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'アオ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '4（数）', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '名前',
          object: { label: '「リン」', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ソラ', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ソラ', kind: 'thing' },
          predicate: '名前',
          object: { label: '「ソラ」', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ソラ', kind: 'thing' },
          predicate: '年齢',
          object: { label: '「6」（文字）', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: '検査の決まり', kind: 'thing' },
          predicate: '対象は',
          object: { label: '猫', kind: 'thing' },
        },
        kind: 'rule',
      },
      {
        triple: {
          subject: { label: '検査の決まり', kind: 'thing' },
          predicate: '名前は',
          object: { label: '必須（1つ以上）', kind: 'thing' },
        },
        kind: 'rule',
      },
      {
        triple: {
          subject: { label: '検査の決まり', kind: 'thing' },
          predicate: '年齢は',
          object: { label: '必須で、整数', kind: 'thing' },
        },
        kind: 'rule',
      },
    ],
    ttlLabel: 'データ（.ttl）— 変わっていない',
    ttl: `@prefix ex: <https://example.com/> .

ex:アオ a ex:猫 .
ex:アオ ex:名前 "アオ" .
ex:アオ ex:年齢 4 .
ex:リン a ex:猫 .
ex:リン ex:名前 "リン" .
ex:ソラ a ex:猫 .
ex:ソラ ex:名前 "ソラ" .
ex:ソラ ex:年齢 "6" .`,
    queryLabel: '検査の決まり（SHACL・.ttl）— 足したのはこちら',
    query: `@prefix ex: <https://example.com/> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

ex:猫の形 a sh:NodeShape ;
  sh:targetClass ex:猫 ;
  sh:property [
    sh:path ex:名前 ;
    sh:minCount 1
  ] ;
  sh:property [
    sh:path ex:年齢 ;
    sh:minCount 1 ;
    sh:datatype xsd:integer
  ] .`,
    ttlNote:
      '決まりも .ttl で書けます。; は「主語は同じで、述語が続く」という略記、[ ] は空白ノードの略記です。ソラの年齢 "6" は囲みがあるので文字で、整数（xsd:integer）の決まりに違反します。3問目のユキを足すと、名前の必須違反がもう1件増えます。',
  },
};
