// 旧版の STAGES / FINAL から lesson-gen/gen.mjs が作った。手で直さない
import { DATA_LABELS, TTL_LABEL, type LessonItem } from '../lesson-item';

export const TRANSITIVE: LessonItem = {
  title: 'A町にいるリンは、日本にいる？',
  concept: '推移性',
  code: 'ex:ある場所は a owl:TransitiveProperty',
  lead: '場所の入れ子が書かれています。「ある場所は」という関係でつないであります。たどってよいかどうかは、まだ決めていません。',
  data: [
    {
      label: DATA_LABELS[0],
      rows: [
        {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        {
          subject: { label: 'リン', kind: 'thing' },
          predicate: 'ある場所は',
          object: { label: 'A町', kind: 'thing' },
        },
        {
          subject: { label: 'A町', kind: 'thing' },
          predicate: 'ある場所は',
          object: { label: 'B市', kind: 'thing' },
        },
        {
          subject: { label: 'B市', kind: 'thing' },
          predicate: 'ある場所は',
          object: { label: '日本', kind: 'thing' },
        },
      ],
    },
  ],
  query: '質問：日本にいる猫は？',
  note: '',
  q1: 'いまのまま聞いたら、リンは答えに入りますか。困りごとは何ですか。',
  q1Options: [
    {
      text: '入る。入れ子をたどれば日本にいると分かるから',
      why: 'たどってよいと決めていない以上、機械はたどりません。書かれているのは「リンはA町にいる」だけです。',
    },
    {
      text: '入らない。「リンは日本にいる」とは書かれておらず、入れ子をたどる決まりもないから',
      why: 'そのとおりです。',
    },
    {
      text: 'B市までは入るが、日本は二段先なので入らない',
      why: '一段先のB市にも入りません。たどる決まり自体がないからです。',
    },
  ],
  q1Correct: 1,
  answer: [
    '入りません。書かれているのは「リンはA町にいる」だけです。',
    'A町がB市の中、B市が日本の中であることは書かれていますが、それをたどってよいという決まりがありません。',
  ],
  why: [
    '場所の入れ子は、何段でも外側へ広がります。いちいち全部書き足すのは手間がかかります。',
    '関係ごとに「たどってよいかどうか」を決めておく場所が要ります。',
  ],
  contrastTitle: '比べると：「隣」の関係では',
  contrast: [
    'A町 ― 隣 ― B町、B町 ― 隣 ― C町 と書かれていても、「A町 ― 隣 ― C町」とは言えません。',
    '隣の隣は、隣とは限りません。たどってよいかどうかは、関係ごとに違います。',
  ],
  contrastNote: 'すべての関係がたどれるわけではありません。決めるのは人間の側です。',
  need: '入れ子のような関係は、途中の点を越えてたどれるようにしたい。',
  q2Lead:
    'リンが「日本にいる猫」に入るようにしてみます。操作を選ぶと、答えがどう変わるかを見せます。',
  q2Before: ['質問：日本にいる猫は？', '答え：（空）'],
  q2Prompt: 'どの操作をしますか。',
  actions: [
    {
      text: 'リンに「ある場所は日本」を手で書き足す',
      result: [
        '質問：日本にいる猫は？ → リン',
        'ただしリンが引っ越すたびに、町・市・国の全部を書き直す必要がある',
      ],
      feedback:
        '今は答えられますが、場所が変わるたびに全部の書き直しになります。入れ子をたどれるようにすれば、直接の場所だけ書けば済みます。',
    },
    {
      text: 'すべての関係を、たどってよいことにする',
      result: [
        '質問：日本にいる猫は？ → リン',
        'ついでに「A町 ― 隣 ― C町」や「友達の友達は友達」まで導かれてしまう',
      ],
      feedback:
        'たどりすぎです。隣や友達は、たどると嘘になります。たどってよいかどうかは関係ごとに決めます。',
    },
    {
      text: '「ある場所は」は入れ子をたどってよい関係だと決める',
      result: [
        'リン ― ある場所は ― B市 と導ける',
        'リン ― ある場所は ― 日本 も導ける',
        '質問：日本にいる猫は？ → リン',
      ],
      feedback:
        '途中の点を越えて、何段でも外側へたどれるようになりました。逆向きの「日本はリンの中にある」は導けません。',
    },
  ],
  actionCorrect: 2,
  solved:
    'たどってよいと決めた関係は、何段でも外側へたどれる。決めていない関係（隣、友達、好き）はたどれない。',
  termIntro:
    '「AはBの中、BはCの中なら、AはCの中」という性質を推移性と呼び、述語に宣言できます。ex:ある場所は a owl:TransitiveProperty のように書きます。祖先の関係（親の親も祖先）にも使えますが、「親である」自体は推移的ではありません。親の親は親ではないからです。',
  q3: 'owl:TransitiveProperty を宣言してよい関係は、どれですか。',
  q3Options: [
    {
      text: '友達である',
      why: 'Aの友達の友達が、Aの友達とは限りません。宣言すると嘘が導かれます。',
    },
    {
      text: '祖先である',
      why: '親の親も祖先です。2問目の場所の入れ子と同じく、たどって成り立つ関係です。',
    },
    { text: '好きである', why: 'Aが好きな人が好きなものを、Aが好きとは限りません。' },
  ],
  q3Correct: 1,
  recap: 'たどってよいと宣言した関係は、何段でも外側へたどれる。宣言していない関係はたどれない。',
  final: {
    note: '場所の入れ子の矢印はそのままで、「ある場所は」はたどってよいというルールが1本足されました。点線の矢印が導けるようになり、リンは「日本にいる猫」に入ります。',
    graph: [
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
          predicate: 'ある場所は',
          object: { label: 'A町', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'A町', kind: 'thing' },
          predicate: 'ある場所は',
          object: { label: 'B市', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'B市', kind: 'thing' },
          predicate: 'ある場所は',
          object: { label: '日本', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ある場所は', kind: 'thing' },
          predicate: '種類は',
          object: { label: 'owl:TransitiveProperty（たどってよい関係）', kind: 'thing' },
        },
        kind: 'rule',
      },
      {
        triple: {
          subject: { label: 'リン', kind: 'thing' },
          predicate: 'ある場所は',
          object: { label: 'B市', kind: 'thing' },
        },
        kind: 'inferred',
      },
      {
        triple: {
          subject: { label: 'リン', kind: 'thing' },
          predicate: 'ある場所は',
          object: { label: '日本', kind: 'thing' },
        },
        kind: 'inferred',
      },
      {
        triple: {
          subject: { label: 'A町', kind: 'thing' },
          predicate: 'ある場所は',
          object: { label: '日本', kind: 'thing' },
        },
        kind: 'inferred',
      },
    ],
    ttlLabel: TTL_LABEL,
    ttl: `@prefix ex: <https://example.com/> .
@prefix owl: <http://www.w3.org/2002/07/owl#> .

ex:リン a ex:猫 .
ex:リン ex:ある場所は ex:A町 .
ex:A町 ex:ある場所は ex:B市 .
ex:B市 ex:ある場所は ex:日本 .
ex:ある場所は a owl:TransitiveProperty .`,
    queryLabel: '質問',
    query: '',
    ttlNote:
      '最後の1行がルールで、これも文の形をしています。「導ける」の3本は書かなくてよく、入れ子が何段増えてもたどれます。逆向きの「日本はリンの中にある」は導けません。',
  },
};
