// 旧版の STAGES / FINAL から lesson-gen/gen.mjs が作った。手で直さない
import { TTL_LABEL, type LessonItem } from '../lesson-item';

export const SAME_AS: LessonItem = {
  title: '二つの名前札が、同じ猫だったら',
  concept: 'owl:sameAs',
  code: 'ex:ao owl:sameAs other:aochan',
  lead: '保護所と動物病院が、別々に記録していました。名前札は違いますが、実は同じ猫だと分かりました。まだ<b>そのことはどこにも書かれていません</b>。',
  data: [
    {
      label: '保護所の記録',
      rows: [
        {
          subject: { label: 'ex:アオ', kind: 'thing' },
          predicate: '好きなもの',
          object: { label: '肉', kind: 'thing' },
        },
      ],
    },
    {
      label: '動物病院の記録',
      rows: [
        {
          subject: { label: 'other:アオちゃん', kind: 'thing' },
          predicate: '体重',
          object: { label: '4（数）', kind: 'literal' },
        },
      ],
    },
  ],
  query: '',
  note: '保護所側には体重がなく、病院側には好きなものがありません。名前札の ex: と other: は、付けた組織が違うことを表します。',
  q1: '「ex:アオ の体重」を聞いたら、どうなりますか。',
  q1Options: [
    {
      text: '4と答えられる。名前が似ているから自動でつながる',
      why: '名前の似ている・似ていないは、機械には関係ありません。つながりは、書かれた分だけです。',
    },
    {
      text: '答えなし。ex:アオ について書かれているのは「好きなもの：肉」だけだから',
      why: 'そのとおりです。',
    },
    {
      text: '体重の記録が消える。名前札が食い違うから',
      why: '消えません。other:アオちゃん の体重として残りますが、別の猫の情報として扱われます。',
    },
  ],
  q1Correct: 1,
  answer: [
    '答えなしです。ex:アオ について書かれているのは「好きなもの：肉」だけです。',
    'other:アオちゃん の体重は、別の猫の情報として扱われます。',
  ],
  why: [
    '同じ猫だと分かっているのは人間だけです。その同一性が書かれていない以上、機械はつなげません。',
    '別々の組織が作ったデータを後からつなぐには、「同じものだ」という宣言を書く場所が要ります。',
  ],
  contrastTitle: '比べると：名前札をどちらか一方に統一したら',
  contrast: [
    '情報はつながりますが、相手組織の記録まで書き換える必要があり、外部からの参照も切れます。',
    '名前札は2つのまま残して、同一性だけを宣言できると都合がよいところです。',
  ],
  contrastNote: '同一性と類似性は別です。「似ている」では情報は統合されません。',
  need: '別々に付けた名前札が同じものを指すことを宣言して、情報を統合したい。',
  q2Lead:
    '体重が答えられるようにしてみます。操作を選ぶと、質問への答えがどう変わるかを見せます。宣言をたどって答える仕組み（推論）が働いているものとします。',
  q2Before: ['質問：ex:アオ の体重は？', '答え：なし'],
  q2Prompt: 'どの操作をしますか。',
  actions: [
    {
      text: '「似ている猫だ」とつなぐ',
      result: ['質問：ex:アオ の体重は？', '答え：なし（似ているだけでは情報は統合されない）'],
      feedback:
        '類似のつながりでは、片方の情報はもう片方に届きません。必要なのは「まったく同じものだ」という宣言です。',
    },
    {
      text: '「同じ猫だ」と宣言してつなぐ',
      result: [
        '質問：ex:アオ の体重は？ → 4',
        '質問：other:アオちゃん の好きなものは？ → 肉',
        '猫としては1匹で、名前札が2つあるだけ',
      ],
      feedback:
        '宣言をたどって、片方の情報がもう片方にも届くようになりました。名前札は2つのまま残っています。',
    },
    {
      text: '病院の記録の名前札を ex:アオ に書き換える',
      result: [
        '質問：ex:アオ の体重は？ → 4',
        'ただし病院側の元の名前札 other:アオちゃん を指していた参照は切れる',
      ],
      feedback:
        '答えは出ますが、相手のデータを書き換えることになります。手が届かない相手の記録には使えません。',
    },
  ],
  actionCorrect: 1,
  solved:
    '「同じものだ」と宣言すれば、片方の情報がもう片方にも届く。ただし強い宣言で、似ている商品同士に使うと価格や在庫まで混ざる。',
  termIntro:
    '別々に付けた名前札が同じものを指す宣言を owl:sameAs と書きます。ex:ao owl:sameAs other:aochan のように書きます。推論する仕組みがこの宣言をたどれば、片方の情報がもう片方にも届きます。「似ている」「関連している」という意味ではなく、「まったく同じものだ」という強い宣言です。',
  q3: 'owl:sameAs を使ってよいのは、どれですか。',
  q3Options: [
    {
      text: '同じ種類の商品2つ（どちらも同じ型番の炊飯器）',
      why: '同じ種類でも、個体としては別物です。同一視すると価格や在庫が混ざります。',
    },
    {
      text: '同じ名前の別人物2人',
      why: '名前が同じでも別人物です。同一視すると、別々の人の情報が混ざります。',
    },
    {
      text: '同じ人物だと確認できた、2つの組織のID',
      why: '2問目で見たとおりです。同一だと確信できるときだけ使うのが作法です。',
    },
  ],
  q3Correct: 2,
  recap:
    '「同じものだ」と宣言すれば、片方の情報がもう片方にも届く。宣言がなければ、名前が似ていてもつながらない。',
  final: {
    note: '名前札は2つのまま残り、その間に「同じ猫だ」という矢印が1本足されました。点線の2本は書かれていませんが、この宣言をたどる推論で導けます。だから ex:アオ の体重も、other:アオちゃん の好きなものも答えられます。',
    graph: [
      {
        triple: {
          subject: { label: 'ex:アオ', kind: 'thing' },
          predicate: '好きなもの',
          object: { label: '肉', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'other:アオちゃん', kind: 'thing' },
          predicate: '体重',
          object: { label: '4（数）', kind: 'literal' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'ex:アオ', kind: 'thing' },
          predicate: 'owl:sameAs（同じものだ）',
          object: { label: 'other:アオちゃん', kind: 'thing' },
        },
        kind: 'added',
      },
      {
        triple: {
          subject: { label: 'ex:アオ', kind: 'thing' },
          predicate: '体重',
          object: { label: '4（数）', kind: 'literal' },
        },
        kind: 'inferred',
      },
      {
        triple: {
          subject: { label: 'other:アオちゃん', kind: 'thing' },
          predicate: '好きなもの',
          object: { label: '肉', kind: 'thing' },
        },
        kind: 'inferred',
      },
    ],
    ttlLabel: TTL_LABEL,
    ttl: `@prefix ex: <https://example.com/> .
@prefix other: <https://other.example.com/> .
@prefix owl: <http://www.w3.org/2002/07/owl#> .

ex:アオ ex:好きなもの ex:肉 .
other:アオちゃん other:体重 4 .
ex:アオ owl:sameAs other:アオちゃん .`,
    queryLabel: '質問',
    query: '',
    ttlNote:
      '書くのは3行だけです。「導ける」の2本は .ttl に書き足さなくてよく、推論が owl:sameAs をたどって届けます。書き足しても同じ意味ですが、元の記録と二重管理になります。',
  },
};
