// 旧版の STAGES / FINAL から lesson-gen/gen.mjs が作った。手で直さない
import { DATA_LABELS, type LessonItem } from '../lesson-item';

export const ALL_TOGETHER: LessonItem = {
  title: '総合：欠けたまま、合体したデータに聞く',
  concept: '組み合わせ：欠けを欠けのまま扱う',
  code: 'OPTIONAL ＋ 言語タグ ＋ FILTER',
  lead: '2つの記録を合わせたデータです。英語の呼び名がある猫とない猫、飼い主が分かる猫と分からない猫が混ざっています。依頼は<b>「4歳以上の猫の一覧。英語の呼び名と飼い主は、あれば付ける」</b>です。',
  data: [
    {
      label: DATA_LABELS[0],
      rows: [
        {
          subject: { label: 'ex:ao', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        {
          subject: { label: 'ex:ao', kind: 'thing' },
          predicate: '呼び名',
          object: { label: '「アオ」@ja', kind: 'literal' },
        },
        {
          subject: { label: 'ex:ao', kind: 'thing' },
          predicate: '呼び名',
          object: { label: '「Ao」@en', kind: 'literal' },
        },
        {
          subject: { label: 'ex:ao', kind: 'thing' },
          predicate: '年齢',
          object: { label: '4（数）', kind: 'literal' },
        },
        {
          subject: { label: 'ex:rin', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        {
          subject: { label: 'ex:rin', kind: 'thing' },
          predicate: '呼び名',
          object: { label: '「リン」@ja', kind: 'literal' },
        },
        {
          subject: { label: 'ex:rin', kind: 'thing' },
          predicate: '年齢',
          object: { label: '6（数）', kind: 'literal' },
        },
        {
          subject: { label: 'ex:rin', kind: 'thing' },
          predicate: '飼い主',
          object: { label: 'Bさん', kind: 'thing' },
        },
      ],
    },
  ],
  query: '',
  note: 'アオには飼い主の文がなく、リンには英語の呼び名がありません。年齢はどちらも数です。',
  q1: 'この依頼のとおりに質問を作るとき、困りごとはどこにありますか。',
  q1Options: [
    {
      text: '英語の呼び名も飼い主も必須にすると、欠けのある猫が両方とも消えて一覧が空になる',
      why: 'そのとおりです。',
    },
    {
      text: '年齢が数なので、4歳以上かどうか比べられない',
      why: '年齢は数として入っているので比べられます。困るのは欠けた欄の扱いです。',
    },
    {
      text: '日本語の呼び名が英語の欄に自動で入ってしまう',
      why: '入りません。英語の欄は @en の印で拾うので、日本語の呼び名は化けません。',
    },
  ],
  q1Correct: 0,
  answer: [
    '英語の呼び名と飼い主を必須にすると、結果は0行です。アオは飼い主が書かれていないので消え、リンは英語の呼び名がないので消えます。',
    '4歳以上の猫が2匹いるのに、一覧は空になります。',
  ],
  why: [
    '年齢の絞り込みは必須の条件ですが、英語の呼び名と飼い主は「あれば付ける」情報です。効き方が違います。',
    '必須と任意を分けないと、欠けた情報がある行が丸ごと消えます。',
  ],
  contrastTitle: '比べると：全部を任意にしたら',
  contrast: [
    '年齢の条件まで任意にすると、4歳未満の猫まで一覧に残ります。',
    '必須の絞り込みと任意の欄は、区別して書く必要があります。',
  ],
  contrastNote:
    'これまでの項目の組み合わせです。型のある数で絞り、印で言葉を分け、欠けは欠けのまま残します。',
  need: '必須の条件で絞りながら、欠けた情報は欠けたまま残して一覧を出したい。',
  q2Lead: '依頼どおりの一覧が出るようにしてみます。操作を選ぶと、一覧がどう変わるかを見せます。',
  q2Before: ['一覧：（空）※英語の呼び名も飼い主も必須にした場合'],
  q2Prompt: 'どの操作をしますか。',
  actions: [
    {
      text: '年齢の条件を外して、猫を全員出す',
      result: ['一覧：アオ、リン（4歳未満がいても全員出てしまう）'],
      feedback:
        '一覧は出ますが、依頼の「4歳以上」が効いていません。必須の絞り込みは残す必要があります。',
    },
    {
      text: '年齢4歳以上で絞り、英語の呼び名と飼い主は「あれば付ける」にする',
      result: [
        '一覧：アオ ― 英語：Ao ― 4歳 ― 飼い主：（空欄）',
        '一覧：リン ― 英語：（空欄） ― 6歳 ― 飼い主：Bさん',
      ],
      feedback:
        '2行とも残り、欠けた欄だけが空になりました。日本語の「リン」が英語の欄に化けることもありません。',
    },
    {
      text: '欠けた欄を推測で埋めてから一覧を出す',
      result: [
        '一覧：アオ ― 英語：Ao ― 4歳 ― 飼い主：不明の誰か（推測）',
        '一覧：リン ― 英語：Rin（推測） ― 6歳 ― 飼い主：Bさん',
      ],
      feedback:
        '見た目は揃いますが、書かれていないことを作ってしまいました。空欄は失敗ではなく、「分からない」という情報です。',
    },
  ],
  actionCorrect: 1,
  solved:
    '言語の印で言葉を分け、型のある数で絞り、任意の欄は欠けても行を残す。揃っていないデータでも、無理に埋めたり消したりせずに答えられる。',
  termIntro:
    '使った道具は、言語タグ（@en）、型つきリテラル（数としての年齢）、FILTER（4歳以上の絞り込み）、OPTIONAL（あれば付ける欄）です。書かれていないものを、ないものとして扱わない。この姿勢が、別々に作られたデータを合体できる理由です。',
  q3: '同じデータに、ユキ（種類は猫、年齢「5」（文字）、英語の呼び名なし、飼い主Cさん）が追加されました。同じ質問（4歳以上、英語と飼い主はあれば付ける）の結果に、ユキは出るでしょうか。',
  q3Options: [
    {
      text: '出る。5歳で4歳以上だから',
      why: 'ユキの年齢は文字の「5」です。数の条件では比べられないので、年齢の絞り込みで落ちます。型の項目で見たとおりです。',
    },
    {
      text: '出る。英語の呼び名がなくても残るから',
      why: '英語の欄は OPTIONAL なので残りますが、落ちる理由は年齢の型です。必須の条件と任意の欄は、効き方が違います。',
    },
    {
      text: '出ない。年齢が文字で、4歳以上かどうか比べられないから',
      why: 'そのとおりです。OPTIONAL は行を残しますが、FILTER の条件は必須の絞り込みなので、比べられないユキは落ちます。',
    },
  ],
  q3Correct: 2,
  recap:
    '「あれば付ける」欄が欠けても行は残る。ただし年齢のような必須の絞り込みは別で、数の条件は数にしか効かない。',
  final: {
    note: 'グラフは前提のままです。アオには飼い主の矢印がなく、リンには英語の呼び名の矢印がありません。欠けを埋めず、消さずに、質問の側で「年齢4歳以上で絞り、英語の呼び名と飼い主はあれば付ける」と書いたのが解き方でした。3問目のユキを足すと ex:ユキ ex:年齢 "5" . の行が増えますが、文字なので絞り込みで落ちます。',
    graph: [
      {
        triple: {
          subject: { label: 'ex:ao', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ex:ao', kind: 'thing' },
          predicate: '呼び名',
          object: { label: '「アオ」@ja', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ex:ao', kind: 'thing' },
          predicate: '呼び名',
          object: { label: '「Ao」@en', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ex:ao', kind: 'thing' },
          predicate: '年齢',
          object: { label: '4（数）', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ex:rin', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ex:rin', kind: 'thing' },
          predicate: '呼び名',
          object: { label: '「リン」@ja', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ex:rin', kind: 'thing' },
          predicate: '年齢',
          object: { label: '6（数）', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ex:rin', kind: 'thing' },
          predicate: '飼い主',
          object: { label: 'Bさん', kind: 'thing' },
        },
        kind: 'base',
      },
    ],
    ttlLabel: 'データ（.ttl）— 変わっていない',
    ttl: `@prefix ex: <https://example.com/> .

ex:ao a ex:猫 .
ex:ao ex:呼び名 "アオ"@ja .
ex:ao ex:呼び名 "Ao"@en .
ex:ao ex:年齢 4 .
ex:rin a ex:猫 .
ex:rin ex:呼び名 "リン"@ja .
ex:rin ex:年齢 6 .
ex:rin ex:飼い主 ex:Bさん .`,
    queryLabel: '質問（SPARQL）— 道具の組み合わせはこちら',
    query: `PREFIX ex: <https://example.com/>

SELECT ?cat ?age ?nameEn ?owner
WHERE {
  ?cat a ex:猫 .
  ?cat ex:年齢 ?age .
  FILTER (?age >= 4)
  OPTIONAL {
    ?cat ex:呼び名 ?nameEn .
    FILTER (lang(?nameEn) = "en")
  }
  OPTIONAL { ?cat ex:飼い主 ?owner . }
}`,
    ttlNote:
      '年齢の絞り込み（FILTER）は必須、英語の呼び名と飼い主（OPTIONAL）は任意です。lang(?nameEn) = "en" は「言語タグが英語のものだけ」という条件で、日本語の「リン」が英語の欄に化けることはありません。',
  },
};
