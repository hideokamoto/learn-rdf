// 旧版の STAGES / FINAL から lesson-gen/gen.mjs が作った。手で直さない
import { DATA_LABELS, TTL_LABEL, type LessonItem } from '../lesson-item';

export const SUBCLASS: LessonItem = {
  title: 'ラグドールのアオが、猫の一覧に出ない',
  concept: 'クラスとサブクラス',
  code: 'ex:ラグドール rdfs:subClassOf ex:猫',
  lead: 'アオの種類が書かれています。種類どうしの上下関係は、まだどこにも書かれていません。',
  data: [
    {
      label: DATA_LABELS[0],
      rows: [
        {
          subject: { label: 'アオ', kind: 'thing' },
          predicate: '種類は',
          object: { label: 'ラグドール', kind: 'thing' },
        },
      ],
    },
  ],
  query: '質問：猫の一覧は？',
  note: '',
  q1: '「猫の一覧」を聞いたら、どうなりますか。困りごとは何ですか。',
  q1Options: [
    {
      text: 'アオが出る。ラグドールが猫の一種だと機械が知っているから',
      why: '機械は知りません。種類の上下関係は、書かれた分だけしか伝わりません。',
    },
    {
      text: '結果は空。ラグドールが猫の一種であることが、どこにも書かれていないから',
      why: 'そのとおりです。',
    },
    {
      text: 'アオが出るが、哺乳類の一覧には出ない',
      why: '猫の一覧にも出ません。「種類は猫」と書かれたものが1つもないからです。',
    },
  ],
  q1Correct: 1,
  answer: [
    '結果は空です。「種類は猫」と書かれたものは1つもありません。',
    'アオについて書かれているのは「種類はラグドール」だけです。',
  ],
  why: [
    '人間には当たり前でも、ラグドールが猫の一種であることは、機械には書かないと伝わりません。',
    '個々の猫に「猫でもある」「哺乳類でもある」と全部書き足すのは手間がかかり、書き漏れます。種類どうしの関係として1回書く場所が要ります。',
  ],
  contrastTitle: '比べると：アオに「種類は猫」と書き足したら',
  contrast: [
    'アオは猫の一覧に出ます。ただし哺乳類の一覧には出ません。',
    '新しい猫が来るたびに、同じ書き足しを繰り返すことになります。',
  ],
  contrastNote: '分類は、個々のデータではなく意味のルールとして持てると都合がよいところです。',
  need: '種類どうしの上下関係を書いて、小さい種類のものを大きい種類の一覧にも出したい。',
  q2Lead: 'アオが猫の一覧に出るようにしてみます。操作を選ぶと、答えがどう変わるかを見せます。',
  q2Before: ['質問：猫の一覧は？', '答え：（空）'],
  q2Prompt: 'どの操作をしますか。',
  actions: [
    {
      text: 'アオに「種類は猫」「種類は哺乳類」を全部手で書き足す',
      result: [
        '質問：猫の一覧は？ → アオ',
        '質問：哺乳類の一覧は？ → アオ',
        'ただし新しい猫が来たら、また全部書き足す必要がある',
      ],
      feedback:
        '今のアオは直りますが、猫が増えるたびに書き足しが増え、書き漏れも起きます。種類の関係として書けば、全員に効きます。',
    },
    {
      text: '「猫はラグドールの一種」と種類の枠を置く',
      result: ['質問：ラグドールの一覧は？ → 世の中の猫が全部入ってしまう'],
      feedback:
        '向きが逆です。ラグドールが猫の一種であって、猫がラグドールの一種ではありません。逆に書くと影響が全体に広がります。',
    },
    {
      text: '「ラグドールは猫の一種」「猫は哺乳類の一種」と種類の枠を入れ子にする',
      result: [
        'アオ ― 種類は ― 猫 と導ける',
        'アオ ― 種類は ― 哺乳類 も導ける',
        '質問：猫の一覧は？ → アオ／哺乳類の一覧は？ → アオ',
      ],
      feedback:
        '種類の関係を1回書いただけで、アオが猫としても哺乳類としても扱われるようになりました。関係は小さい側から大きい側へだけたどれます。',
    },
  ],
  actionCorrect: 2,
  solved:
    '種類の枠を入れ子にすると、小さい種類のものが大きい種類としても扱われる。逆向き（すべての猫はラグドール）は導けない。',
  termIntro:
    '猫やラグドールのような種類をクラス、その上下関係をサブクラスと呼びます。「ラグドールは猫の一種」は ex:ラグドール rdfs:subClassOf ex:猫 と書きます。「アオ ― 種類は ― ラグドール」の「種類は」は rdf:type（a と略記します）です。',
  q3: 'ex:ユキ a ex:メインクーン、ex:メインクーン rdfs:subClassOf ex:猫 と書かれています。推論で導けるのは？',
  q3Options: [
    {
      text: 'すべての猫はメインクーンである',
      why: '逆向きです。メインクーンは猫の一種でも、猫がメインクーンとは限りません。',
    },
    {
      text: '何も導けない。「ユキは猫」と書かれていないから',
      why: '書かれていなくても、サブクラスの関係をたどって導けます。2問目のアオと同じです。',
    },
    {
      text: 'ユキは猫である',
      why: 'そのとおりです。小さい側（メインクーン）から大きい側（猫）へたどれます。',
    },
  ],
  q3Correct: 2,
  recap: '種類の上下関係は小さい側から大きい側へたどれる。逆向きは導けない。',
  final: {
    note: 'データの矢印は1本のままで、種類どうしのルールが2本足されました。点線の矢印は書かれていませんが、ルールをたどって導けます。アオは猫の一覧にも哺乳類の一覧にも出るようになりました。',
    graph: [
      {
        triple: {
          subject: { label: 'アオ', kind: 'thing' },
          predicate: '種類は',
          object: { label: 'ラグドール', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ラグドール', kind: 'thing' },
          predicate: 'rdfs:subClassOf（一種である）',
          object: { label: '猫', kind: 'thing' },
        },
        kind: 'rule',
      },
      {
        triple: {
          subject: { label: '猫', kind: 'thing' },
          predicate: 'rdfs:subClassOf（一種である）',
          object: { label: '哺乳類', kind: 'thing' },
        },
        kind: 'rule',
      },
      {
        triple: {
          subject: { label: 'アオ', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        kind: 'inferred',
      },
      {
        triple: {
          subject: { label: 'アオ', kind: 'thing' },
          predicate: '種類は',
          object: { label: '哺乳類', kind: 'thing' },
        },
        kind: 'inferred',
      },
      {
        triple: {
          subject: { label: 'ラグドール', kind: 'thing' },
          predicate: 'rdfs:subClassOf（一種である）',
          object: { label: '哺乳類', kind: 'thing' },
        },
        kind: 'inferred',
      },
    ],
    ttlLabel: TTL_LABEL,
    ttl: `@prefix ex: <https://example.com/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .

ex:アオ a ex:ラグドール .
ex:ラグドール rdfs:subClassOf ex:猫 .
ex:猫 rdfs:subClassOf ex:哺乳類 .`,
    queryLabel: '質問',
    query: '',
    ttlNote:
      '書くのは3行だけです。a は「種類は」（rdf:type）の略記です。「導ける」の矢印は .ttl に書かなくてよく、新しいラグドールが来ても同じルールで猫・哺乳類と導けます。逆向き（すべての猫はラグドール）は導けません。',
  },
};
