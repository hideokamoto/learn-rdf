// 旧版の STAGES / FINAL から lesson-gen/gen.mjs が作った。手で直さない
import { DATA_LABELS, TTL_LABEL, type LessonItem } from '../lesson-item';

export const DOMAIN_RANGE: LessonItem = {
  title: '「診る」から、種類も分かるようにしたい',
  concept: 'domain と range',
  code: 'ex:診る rdfs:domain ex:獣医 ／ rdfs:range ex:猫',
  lead: '1つの文が書かれています。Bさんとリンの種類は、どこにも書かれていません。文の<b>左側を主語、真ん中を述語、右側を目的語</b>と呼びます。',
  data: [
    {
      label: DATA_LABELS[0],
      rows: [
        {
          subject: { label: 'Bさん', kind: 'thing' },
          predicate: '診る',
          object: { label: 'リン', kind: 'thing' },
        },
      ],
    },
  ],
  query: '質問：獣医の一覧は？／猫の一覧は？',
  note: '',
  q1: 'いまのまま聞いたら、どうなりますか。困りごとは何ですか。',
  q1Options: [
    {
      text: 'Bさんは獣医、リンは猫と答えられる。文の意味から分かるから',
      why: '文の意味は人間には分かっても、機械には書かれた分だけしか伝わりません。',
    },
    { text: 'どちらも空。Bさんとリンの種類が書かれていないから', why: 'そのとおりです。' },
    {
      text: '種類が書かれていないので、エラーになる',
      why: 'エラーにはなりません。ただ、一覧には出てきません。',
    },
  ],
  q1Correct: 1,
  answer: [
    '獣医の一覧も猫の一覧も空です。種類がどこにも書かれていないからです。',
    '「診る」という文があるのに、その両端が何者かは機械には伝わっていません。',
  ],
  why: [
    '文が書かれるたびに、両端の種類をいちいち書き足すのは手間がかかり、漏れます。',
    '述語の使い方として「左はいつも何か、右はいつも何か」を1回決めておく場所が要ります。',
  ],
  contrastTitle: '比べると：Bさんとリンに種類を書き足したら',
  contrast: [
    'この2人は一覧に出ます。ただし次に書かれた文の両端には効きません。',
    '述語の使い方として決めれば、文が書かれただけで両端の種類が決まります。',
  ],
  contrastNote: '種類を書く仕事を、個々のデータから述語の意味へ移したいところです。',
  need: '述語の使い方を決めておいて、文が書かれただけで両端の種類が分かるようにしたい。',
  q2Lead: 'Bさんとリンが一覧に出るようにしてみます。操作を選ぶと、答えがどう変わるかを見せます。',
  q2Before: ['質問：獣医の一覧は？ → （空）', '質問：猫の一覧は？ → （空）'],
  q2Prompt: 'どの操作をしますか。',
  actions: [
    {
      text: '種類が書かれていない文を、エラーで止める決まりにする',
      result: ['「Bさん ― 診る ― リン」がエラーで止まる', '獣医の一覧も猫の一覧も、依然として空'],
      feedback:
        '止めるのは検査の仕事で、後の項目で扱います。ここで欲しいのは、書かれた文から種類を導くことです。',
    },
    {
      text: '「診る」の左はいつも獣医、右はいつも猫と、述語の使い方を決める',
      result: [
        'Bさん ― 種類は ― 獣医 と導かれる',
        'リン ― 種類は ― 猫 と導かれる',
        '質問：獣医の一覧は？ → Bさん／猫の一覧は？ → リン',
      ],
      feedback:
        '文が書かれただけで、両端の種類が決まりました。種類が未記入でもエラーにはなりません。',
    },
    {
      text: 'Bさんに「種類は獣医」、リンに「種類は猫」と手で書き足す',
      result: [
        '質問：獣医の一覧は？ → Bさん／猫の一覧は？ → リン',
        'ただし次に「Cさん ― 診る ― ソラ」と書かれても、Cさんとソラの種類は分からないまま',
      ],
      feedback:
        'この2人は直りますが、新しい文には効きません。述語の使い方として決めれば、すべての文に効きます。',
    },
  ],
  actionCorrect: 1,
  solved:
    '述語の使い方を決めると、文の主語と目的語の種類が導かれる。ただし検査ではないので、書き間違えて「リン ― 診る ― Bさん」と書くと、リンが獣医、Bさんが猫と逆に導かれ、エラーにはならない。',
  termIntro:
    '述語ごとに「主語はいつも何か」を domain、「目的語はいつも何か」を range として決めておけます。ex:診る rdfs:domain ex:獣医、ex:診る rdfs:range ex:猫 のように書きます。これは検査ではなく推論です。間違いを止めたい場合は、後の項目の検査の仕組みが別に要ります。',
  q3: 'ex:預かる rdfs:domain ex:預かり主、ex:預かる rdfs:range ex:猫 と決めてあり、Cさん ― 預かる ― ソラ と書かれています。導けるのは？',
  q3Options: [
    {
      text: 'Cさんは猫で、ソラは預かり主',
      why: '主語と目的語が逆です。文の左が主語（預かり主）、右が目的語（猫）です。',
    },
    {
      text: 'Cさんは預かり主で、ソラは猫',
      why: '2問目で見たとおりです。domain が主語側、range が目的語側です。',
    },
    {
      text: '何も導けない。種類が書かれていないから',
      why: '種類が書かれていなくても、domain と range から導けます。2問目のBさんとリンと同じです。',
    },
  ],
  q3Correct: 1,
  recap:
    '述語の使い方のルールがあれば、文の主語と目的語の種類が導かれる。検査ではないので、書き間違いは止まらない。',
  final: {
    note: '文は1本のままで、「診る」という述語の使い方のルールが2本足されました。両端の種類は点線のとおり導けます。Bさんは獣医の一覧に、リンは猫の一覧に出るようになりました。',
    graph: [
      {
        triple: {
          subject: { label: 'Bさん', kind: 'thing' },
          predicate: '診る',
          object: { label: 'リン', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: '診る', kind: 'thing' },
          predicate: 'rdfs:domain（左はいつも）',
          object: { label: '獣医', kind: 'thing' },
        },
        kind: 'rule',
      },
      {
        triple: {
          subject: { label: '診る', kind: 'thing' },
          predicate: 'rdfs:range（右はいつも）',
          object: { label: '猫', kind: 'thing' },
        },
        kind: 'rule',
      },
      {
        triple: {
          subject: { label: 'Bさん', kind: 'thing' },
          predicate: '種類は',
          object: { label: '獣医', kind: 'thing' },
        },
        kind: 'inferred',
      },
      {
        triple: {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        kind: 'inferred',
      },
    ],
    ttlLabel: TTL_LABEL,
    ttl: `@prefix ex: <https://example.com/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .

ex:Bさん ex:診る ex:リン .
ex:診る rdfs:domain ex:獣医 .
ex:診る rdfs:range ex:猫 .`,
    queryLabel: '質問',
    query: '',
    ttlNote:
      'ルールもデータと同じ形の文（トリプル）で書きます。「導ける」の種類の文は書かなくてよく、「Cさん ― 診る ― ソラ」と新しい文が書かれれば、その両端にも自動で効きます。ただし検査ではないので、書き間違いは止まりません。',
  },
};
