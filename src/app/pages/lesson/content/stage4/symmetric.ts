// 旧版の STAGES / FINAL から lesson-gen/gen.mjs が作った。手で直さない
import { DATA_LABELS, TTL_LABEL, type LessonItem } from '../lesson-item';

export const SYMMETRIC: LessonItem = {
  title: '配偶者の向きを逆にしても同じはず',
  concept: '対称性',
  code: 'ex:配偶者 a owl:SymmetricProperty',
  lead: '1つの文が書かれています。向きを逆にした文は書かれていません。',
  data: [
    {
      label: DATA_LABELS[0],
      rows: [
        {
          subject: { label: 'Aさん', kind: 'thing' },
          predicate: '配偶者',
          object: { label: 'Cさん', kind: 'thing' },
        },
      ],
    },
  ],
  query: '質問：Cさんの配偶者は誰？',
  note: '',
  q1: 'いまのまま聞いたら、どうなりますか。困りごとは何ですか。',
  q1Options: [
    {
      text: 'Aさんと答えられる。配偶者は両向きだと機械が知っているから',
      why: '機械は知りません。書かれているのは片方向の文だけです。',
    },
    {
      text: '答えなし。書かれているのは「Aさん ― 配偶者 ― Cさん」だけだから',
      why: 'そのとおりです。',
    },
    {
      text: 'Cさんと答えられる。自分自身が配偶者になるから',
      why: 'そんなことは導かれません。答えなしです。',
    },
  ],
  q1Correct: 1,
  answer: [
    '答えなしです。書かれているのは「Aさん ― 配偶者 ― Cさん」だけです。',
    '向きを逆にしても同じ関係だということは、書かないと伝わりません。',
  ],
  why: [
    '前の項目の裏返しとは違い、こちらは述語が変わりません。同じ関係のまま、向きだけが逆になります。',
    '関係ごとに「両向きに成り立つかどうか」を決めておく場所が要ります。',
  ],
  contrastTitle: '比べると：「好きである」では',
  contrast: [
    'AさんがBさんを好きでも、BさんがAさんを好きとは限りません。',
    '両向きに成り立つかどうかは、関係ごとに違います。',
  ],
  contrastNote: 'すべての関係を両向きにすると、嘘が導かれます。',
  need: '向きを逆にしても同じ関係については、片方向の文から逆向きを導きたい。',
  q2Lead:
    '「Cさんの配偶者は誰？」に答えられるようにしてみます。操作を選ぶと、答えがどう変わるかを見せます。',
  q2Before: ['質問：Cさんの配偶者は誰？', '答え：なし'],
  q2Prompt: 'どの操作をしますか。',
  actions: [
    {
      text: 'すべての関係を両向きに成り立つことにする',
      result: [
        '質問：Cさんの配偶者は誰？ → Aさん',
        'ついでに「教える」まで両向きになり、教わる側が教える側になってしまう',
      ],
      feedback: '広げすぎです。両向きに成り立つかどうかは、関係ごとに決めます。',
    },
    {
      text: '裏返し用の別の言葉「配偶者である相手は」を作って決める',
      result: [
        'Cさん ― 配偶者である相手は ― Aさん と導ける',
        'ただし同じ関係なのに言葉が2つに分かれ、質問も2通りに分かれる',
      ],
      feedback:
        '答えは出ますが、同じ関係に言葉が2つ要ることになります。述語が変わらない関係には、そのまま両向きだと決める方法があります。',
    },
    {
      text: '「配偶者」は向きを逆にしても同じ関係だと決める',
      result: ['Cさん ― 配偶者 ― Aさん と導ける', '質問：Cさんの配偶者は誰？ → Aさん'],
      feedback: '同じ述語のまま、向きだけを逆にした文が導けました。片方向だけ書けば済みます。',
    },
  ],
  actionCorrect: 2,
  solved:
    '両向きに成り立つと決めた関係は、同じ述語のまま向きを逆にした文が導ける。「好きである」のような関係には使えない。',
  termIntro:
    '「両向きに成り立つ」という性質を対称性と呼び、ex:配偶者 a owl:SymmetricProperty のように宣言します。前の項目の逆関係（owl:inverseOf）は裏返すと述語が変わり、対称性は同じ述語のまま向きだけが変わります。',
  q3: 'owl:SymmetricProperty を宣言してよい関係は、どれですか。',
  q3Options: [
    { text: '好きである', why: 'AがBを好きでも、BがAを好きとは限りません。' },
    {
      text: '親である',
      why: 'AがBの親でも、BがAの親ではありません。裏返しは「子である」で、逆関係のほうです。',
    },
    {
      text: '兄弟である',
      why: 'AとBが兄弟なら、BとAも兄弟です。2問目の配偶者と同じく、同じ述語のまま両向きに成り立ちます。',
    },
  ],
  q3Correct: 2,
  recap: '対称な関係は、同じ述語のまま向きを逆にした文が導ける。逆関係は裏返すと述語が変わる。',
  final: {
    note: '文は1本のままで、「配偶者」は両向きに成り立つというルールが1本足されました。同じ述語のまま向きを逆にした点線の文が導け、「Cさんの配偶者は誰？」に Aさん と答えられます。',
    graph: [
      {
        triple: {
          subject: { label: 'Aさん', kind: 'thing' },
          predicate: '配偶者',
          object: { label: 'Cさん', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: '配偶者', kind: 'thing' },
          predicate: '種類は',
          object: { label: 'owl:SymmetricProperty（両向きに成り立つ関係）', kind: 'thing' },
        },
        kind: 'rule',
      },
      {
        triple: {
          subject: { label: 'Cさん', kind: 'thing' },
          predicate: '配偶者',
          object: { label: 'Aさん', kind: 'thing' },
        },
        kind: 'inferred',
      },
    ],
    ttlLabel: TTL_LABEL,
    ttl: `@prefix ex: <https://example.com/> .
@prefix owl: <http://www.w3.org/2002/07/owl#> .

ex:Aさん ex:配偶者 ex:Cさん .
ex:配偶者 a owl:SymmetricProperty .`,
    queryLabel: '質問',
    query: '',
    ttlNote:
      '前の項目の逆関係と違い、裏返しても述語は「配偶者」のままです。書くのは片方向の文とルールの2行だけで、逆向きは導けます。',
  },
};
