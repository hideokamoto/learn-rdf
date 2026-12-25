// 旧版の STAGES / FINAL から lesson-gen/gen.mjs が作った。手で直さない
import { DATA_LABELS, TTL_LABEL, type LessonItem } from '../lesson-item';

export const LANGUAGE_TAG: LessonItem = {
  title: '同じ種類に、言葉ごとの呼び方',
  concept: '言語タグ',
  code: '"dog"@en',
  lead: '「犬」という種類の呼び方を、言葉ごとに並べたいとします。書き方の約束を先に1つだけ：文字の後ろの <b>@ja は日本語の印、@fr はフランス語の印</b>です。印が付いていない文字もあります。',
  data: [
    {
      label: DATA_LABELS[0],
      rows: [
        {
          subject: { label: '犬の種類', kind: 'thing' },
          predicate: '呼び方は',
          object: { label: '「犬」@ja', kind: 'literal' },
        },
        {
          subject: { label: '犬の種類', kind: 'thing' },
          predicate: '呼び方は',
          object: { label: '「dog」（印なし）', kind: 'literal' },
        },
        {
          subject: { label: '犬の種類', kind: 'thing' },
          predicate: '呼び方は',
          object: { label: '「chien」@fr', kind: 'literal' },
        },
      ],
    },
  ],
  query: '',
  note: '「dog」は見た目には英語ですが、印は付いていません。',
  q1: '英語表示のために「英語の印（@en）が付いた呼び方」を取り出したら、何が出ますか。',
  q1Options: [
    {
      text: '「dog」が出る。見た目が英語だから',
      why: '機械は見た目では判断しません。付いている印だけを見ます。',
    },
    {
      text: '「犬」「dog」「chien」の全部が出る',
      why: '全部は出ません。英語の印（@en）が付いたものだけを探す質問だからです。',
    },
    { text: '何も出ない。英語の印（@en）が付いた呼び方が1つもないから', why: 'そのとおりです。' },
  ],
  q1Correct: 2,
  answer: [
    '何も出ません。@en の印が付いた呼び方は1つもないからです。',
    '印なしの「dog」は、英語とは判定されません。',
  ],
  why: [
    '機械が見るのは文字の見た目ではなく、付いている印です。',
    '印なしは「英語」ではなく「言葉不明」として扱われます。言葉ごとに取り出すには、記録する時点で印が要ります。',
  ],
  contrastTitle: '比べると：日本語表示とフランス語表示では',
  contrast: [
    '日本語表示では「犬」@ja、フランス語表示では「chien」@fr が出ます。印が付いているものは取り出せます。',
    '出てこないのは、印の付いていない英語だけです。',
  ],
  contrastNote: '「入っているのに出てこない」ときは、印の付け忘れを疑うことになります。',
  need: '同じものに言葉ごとの呼び方を並べ、読む人の言葉で取り出せるようにしたい。',
  q2Lead:
    '英語表示で「dog」が出るようにしてみます。操作を選ぶと、表示結果がどう変わるかを見せます。',
  q2Before: ['英語表示の結果：（空）', '日本語表示の結果：犬'],
  q2Prompt: 'どの操作をしますか。',
  actions: [
    {
      text: '「dog」を「Dog」に書き換える',
      result: ['英語表示の結果：（空）'],
      feedback:
        '書き換えても印は付いていないので、英語とは判定されません。問題は文字の形ではなく、印の有無です。',
    },
    {
      text: '表示する側で、見た目が英語っぽい文字を拾うようにする',
      result: [
        '英語表示の結果：dog（たまたま当たった）',
        '別の種類では「perro」（スペイン語）まで英語として拾ってしまった',
      ],
      feedback:
        '見た目判定は当てになりません。表示の側では直らず、記録する側で印を付けるのが仕事です。',
    },
    {
      text: '「dog」に英語の印を付ける',
      result: ['英語表示の結果：dog', '日本語表示の結果：犬', 'フランス語表示の結果：chien'],
      feedback:
        '印を付けた途端、英語表示で取り出せるようになりました。同じ種類に何語の呼び方でも並べておけます。',
    },
  ],
  actionCorrect: 2,
  solved:
    '文字に言葉の印を付けると、読む人の言葉で取り出せる。印なしは言葉不明で、特定の言葉を探す質問には引っかからない。',
  termIntro:
    '文字の後ろに付ける @en や @ja のような印を、言語タグと呼びます。"dog"@en のように書きます。同じものに言葉ごとの表記を並べるための仕組みです。',
  q3: '別の種類に「perro」@es（スペイン語の印）と「perro」（印なし）の2つが記録されています。スペイン語の印（@es）で取り出したら？',
  q3Options: [
    {
      text: '2つとも出る。文字が同じだから',
      why: '文字の一致では拾われません。印で取り出す質問は印だけを見ます。',
    },
    {
      text: '「perro」@es の1つだけが出る',
      why: '1問目・2問目で見たとおりです。文字が同じでも、印が付いたものだけが拾われます。',
    },
    {
      text: '印なしの「perro」だけが出る',
      why: '逆です。印なしは言葉不明として扱われ、@es の質問には引っかかりません。',
    },
  ],
  q3Correct: 1,
  recap:
    '取り出しは文字の見た目ではなく印で決まる。印なしは「言葉不明」で、特定の言葉の印を探す質問には引っかからない。',
  final: {
    note: '点は1つ（犬の種類）のままで、そこから言葉ごとの呼び方へ矢印が3本出ています。印なしだった「dog」は、「dog」@en に直りました。文字が同じでも印が違えば別の値として並びます。',
    graph: [
      {
        triple: {
          subject: { label: '犬の種類', kind: 'thing' },
          predicate: '呼び方は',
          object: { label: '「犬」@ja', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: '犬の種類', kind: 'thing' },
          predicate: '呼び方は',
          object: { label: '「dog」@en', kind: 'literal' },
        },
        kind: 'added',
      },
      {
        triple: {
          subject: { label: '犬の種類', kind: 'thing' },
          predicate: '呼び方は',
          object: { label: '「chien」@fr', kind: 'literal' },
        },
        kind: 'base',
      },
    ],
    ttlLabel: TTL_LABEL,
    ttl: `@prefix ex: <https://example.com/> .

ex:犬の種類 ex:呼び方は "犬"@ja .
ex:犬の種類 ex:呼び方は "dog"@en .
ex:犬の種類 ex:呼び方は "chien"@fr .`,
    queryLabel: '質問',
    query: '',
    ttlNote:
      '文字の後ろの @ja / @en / @fr が言語タグです。英語表示は @en の付いた行だけを拾うので、dog が出るようになりました。',
  },
};
