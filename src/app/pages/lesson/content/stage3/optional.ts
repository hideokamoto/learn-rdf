// 旧版の STAGES / FINAL から lesson-gen/gen.mjs が作った。手で直さない
import { DATA_LABELS, type LessonItem } from '../lesson-item';

export const OPTIONAL_QUERY: LessonItem = {
  title: '飼い主が書かれていない猫は、消える？',
  concept: 'OPTIONAL',
  code: 'OPTIONAL { ?cat ex:owner ?owner }',
  lead: '猫と飼い主の一覧を作ります。リンの飼い主は、まだ書かれていません。いまの質問は<b>「飼い主が必須」</b>の形です。',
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
          predicate: '飼い主',
          object: { label: 'Aさん', kind: 'thing' },
        },
        {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '毛の色',
          object: { label: '「白黒」', kind: 'literal' },
        },
        {
          subject: { label: 'ソラ', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        {
          subject: { label: 'ソラ', kind: 'thing' },
          predicate: '飼い主',
          object: { label: 'Bさん', kind: 'thing' },
        },
      ],
    },
  ],
  query: '',
  note: '「種類は猫」の文が3匹分あります。飼い主の文はアオとソラの分だけです。',
  q1: '「飼い主が必須」の形で質問したら、リンは一覧にどう出ますか。',
  q1Options: [
    {
      text: 'リンは一覧に残り、飼い主の欄だけが空になる',
      why: 'それは「あれば付ける」形の結果です。必須の形では、行ごと消えます。',
    },
    { text: 'リンは行ごと消えて、アオとソラだけが残る', why: 'そのとおりです。' },
    {
      text: 'リンは残り、飼い主の欄に「飼い主なし」と入る',
      why: '「飼い主なし」とは入りません。書かれていないことは「いない」とは別です。',
    },
  ],
  q1Correct: 1,
  answer: [
    '結果は2行で、リンは行ごと消えます。アオ ― Aさん、ソラ ― Bさんだけです。',
    'リンが猫であることは書かれているのに、一覧からいなくなります。',
  ],
  why: [
    '通常の質問では、条件に合わない行は消えます。飼い主の文がないリンは、条件を満たせません。',
    '依頼は「猫の一覧に、飼い主が分かれば付ける」です。欠けた情報を理由に対象まで消したくありません。',
  ],
  contrastTitle: '比べると：空欄を「飼い主なし」と読んだら',
  contrast: [
    'リンを勝手に野良猫認定してしまいます。書かれていないことは、ないこととは別です。',
    '空欄は「分からない」という正直な情報です。',
  ],
  contrastNote: '必須の情報と、あれば付ける情報を分けて書く仕組みが要ります。',
  need: '猫は全員一覧に残し、飼い主は分かっている場合だけ付けたい。',
  q2Lead: 'リンが消えないようにしてみます。操作を選ぶと、一覧がどう変わるかを見せます。',
  q2Before: ['一覧：アオ ― 飼い主：Aさん／ソラ ― 飼い主：Bさん（リンは消えている）'],
  q2Prompt: 'どの操作をしますか。',
  actions: [
    {
      text: 'リンの飼い主欄に「なし」と書き込む',
      result: ['一覧：アオ ― Aさん／リン ― なし／ソラ ― Bさん'],
      feedback:
        '一覧には出ますが、「分からない」ことを「いない」と断定してしまいました。後で飼い主が分かっても、記録が嘘になります。',
    },
    {
      text: '飼い主の取得を「あれば付ける」に切り替える',
      result: ['一覧：アオ ― 飼い主：Aさん／リン ― 飼い主：（空欄）／ソラ ― 飼い主：Bさん'],
      feedback:
        '猫は3匹とも残り、飼い主が書かれていないリンだけ欄が空になりました。空欄は「いない」ではなく「分からない」です。',
    },
    {
      text: '飼い主のいる猫だけの一覧に依頼を変える',
      result: ['一覧：アオ ― Aさん／ソラ ― Bさん'],
      feedback:
        '依頼を変えれば済みますが、本来の依頼は「猫の一覧」です。欠けを理由に対象を落とさない書き方が要ります。',
    },
  ],
  actionCorrect: 1,
  solved:
    '「あれば付ける」部分が見つからなくても、土台の行は残って欄が空になる。必須の情報と任意の情報を分けて書ける。',
  termIntro:
    '「あれば付ける」部分を OPTIONAL と書きます。たとえば ?cat a ex:Cat . OPTIONAL { ?cat ex:owner ?owner } のように書きます。一覧の土台は「種類は猫」の文で、飼い主の部分だけを OPTIONAL にします。見つかれば値を付け、見つからなければ行を落とさず空欄のまま残します。',
  q3: '猫の一覧に「ワクチンの日は、あれば付ける」で質問します。ユキ（種類は猫）のワクチンの日は書かれていません。ユキの行は？',
  q3Options: [
    {
      text: '残って、ワクチンの日の欄は空になる',
      why: '2問目で見たとおりです。欠けた情報は、欠けたまま見せます。',
    },
    {
      text: '一覧から消える',
      why: '消えません。「あれば付ける」部分が見つからなくても、土台の行は残ります。必須の形にしたときだけ消えます。',
    },
    {
      text: 'ワクチンの日の欄に今日の日付が入る',
      why: '入りません。書かれていない値を、機械が勝手に作ることはありません。欄は空のままです。',
    },
  ],
  q3Correct: 0,
  recap:
    '「あれば付ける」部分が見つからなくても、土台の行は残って欄が空になる。空欄は「いない」ではなく「分からない」。',
  final: {
    note: 'グラフは変わっていません。リンに飼い主の矢印は足されておらず、欠けたままです。変わったのは質問の書き方で、飼い主の部分だけ「あれば付ける」になったため、リンが一覧に残ります。',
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
          predicate: '飼い主',
          object: { label: 'Aさん', kind: 'thing' },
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
          predicate: '毛の色',
          object: { label: '「白黒」', kind: 'literal' },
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
          predicate: '飼い主',
          object: { label: 'Bさん', kind: 'thing' },
        },
        kind: 'base',
      },
    ],
    ttlLabel: 'データ（.ttl）— 変わっていない',
    ttl: `@prefix ex: <https://example.com/> .

ex:アオ a ex:猫 .
ex:アオ ex:飼い主 ex:Aさん .
ex:リン a ex:猫 .
ex:リン ex:毛の色 "白黒" .
ex:ソラ a ex:猫 .
ex:ソラ ex:飼い主 ex:Bさん .`,
    queryLabel: '質問（SPARQL）— 変わったのはこちら',
    query: `PREFIX ex: <https://example.com/>

SELECT ?cat ?owner
WHERE {
  ?cat a ex:猫 .
  OPTIONAL { ?cat ex:飼い主 ?owner . }
}`,
    ttlNote:
      'a は「種類は」（rdf:type）の略記です。OPTIONAL の中が見つからないリンは、行が残って ?owner だけが空欄になります。空欄は「飼い主がいない」ではなく「分からない」です。',
  },
};
