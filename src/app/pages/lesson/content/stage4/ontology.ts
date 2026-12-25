// 旧版の STAGES / FINAL から lesson-gen/gen.mjs が作った。手で直さない
import { DATA_LABELS, TTL_LABEL, type LessonItem } from '../lesson-item';

export const ONTOLOGY: LessonItem = {
  title: '総合：データはそのまま、答えだけ変わる',
  concept: 'オントロジー',
  code: 'データ ＋ 意味のルールの集まり',
  lead: '最後に、これまでのルールを全部足します。<b>データは1文字も変えません。</b>いまはルールが何も足されていない状態です。',
  data: [
    {
      label: DATA_LABELS[0],
      rows: [
        {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '種類は',
          object: { label: 'シャム', kind: 'thing' },
        },
        {
          subject: { label: 'Aさん', kind: 'thing' },
          predicate: '飼う',
          object: { label: 'リン', kind: 'thing' },
        },
        {
          subject: { label: 'リン', kind: 'thing' },
          predicate: 'ある場所は',
          object: { label: '尼崎市', kind: 'thing' },
        },
        {
          subject: { label: '尼崎市', kind: 'thing' },
          predicate: 'ある場所は',
          object: { label: '日本', kind: 'thing' },
        },
      ],
    },
  ],
  query: '質問：猫の一覧は？／日本にいるものは？／リンを飼っている人は？',
  note: '',
  q1: 'ルールなしのまま聞いたら、どうなりますか。困りごとは何ですか。',
  q1Options: [
    {
      text: '全部答えられる。データに材料が揃っているから',
      why: '材料は揃っていても、言葉の意味が書かれていないので答えに届きません。',
    },
    {
      text: '猫の一覧は空、日本にいるものは尼崎市だけ、飼っている人は答えなし',
      why: 'そのとおりです。',
    },
    {
      text: '猫の一覧にだけリンが出て、他は答えなし',
      why: '猫の一覧も空です。「種類は猫」と書かれていないからです。',
    },
  ],
  q1Correct: 1,
  answer: [
    '猫の一覧は空です（「種類は猫」と書かれていません）。',
    '日本にいるものは尼崎市だけで、リンは出てきません。リンを飼っている人は答えなしです（裏返しの文がありません）。',
  ],
  why: [
    'データには材料が揃っているのに、書かれた文だけでは答えに届きません。',
    '足りないのはデータではなく、言葉の意味のルールです。',
  ],
  contrastTitle: '比べると：データに全部書き足したら',
  contrast: [
    '答えは出ますが、新しいデータが来るたびに書き足しが増えます。',
    'ルールは言葉の意味に対して書かれているので、新しいデータにもそのまま効きます。',
  ],
  contrastNote: '分類、述語の使い方、たどれる関係、裏返し。これらを組み合わせます。',
  need: 'データを書き換えずに、意味のルールを足すだけで答えを増やしたい。',
  q2Lead:
    '全部の質問に答えられるようにしてみます。操作を選ぶと、答えがどう変わるかを見せます。足すルールは4つ：シャムは猫の一種、「飼う」の左はいつも人で右はいつも猫、「ある場所は」は入れ子をたどれる、「飼う」の裏返しは「飼われている相手は」。',
  q2Before: [
    '質問：猫の一覧は？ → （空）',
    '質問：日本にいるものは？ → 尼崎市',
    '質問：リンを飼っている人は？ → なし',
  ],
  q2Prompt: 'どの操作をしますか。',
  actions: [
    {
      text: '検査の決まりだけを掛ける',
      result: ['違反の有無は分かるようになった', 'ただし猫の一覧は空のままで、答えは増えていない'],
      feedback:
        '検査は形を確かめるもので、答えを増やすものではありません。答えを増やすのは推論のルールです。',
    },
    {
      text: 'データに「リンは猫」「リンは日本にいる」などを全部書き足す',
      result: [
        '質問には全部答えられるようになった',
        'ただし新しい猫が来たら、また全部書き足す必要がある',
      ],
      feedback:
        '今のリンは直りますが、新しいデータには効きません。ルールとして書けば、言葉の意味に対して効きます。',
    },
    {
      text: '意味のルール4つを足す（データは変えない）',
      result: [
        'リン ― 種類は ― 猫 と導ける（シャムの上位から）',
        'Aさん ― 種類は ― 人 と導ける（「飼う」の左から）',
        'リン ― ある場所は ― 日本 と導ける（入れ子をたどって）',
        'リン ― 飼われている相手は ― Aさん と導ける（文を裏返して）',
      ],
      feedback:
        'データは1文字も変えていないのに、全部の質問に答えられるようになりました。増えたのは意味のルールだけです。',
    },
  ],
  actionCorrect: 2,
  solved:
    '答えが増えたのは、データが増えたからではなく、意味のルールが増えたから。ルールは言葉の意味に対して書かれているので、新しいデータにもそのまま効く。逆に、ルールが間違っていれば、間違った答えが自信満々に導かれる。',
  termIntro:
    '種類の入れ子、述語の使い方、たどれる関係、裏返し。こうした意味のルールの集まりを、オントロジーと呼びます。データとルールを分けて持てるので、ルールを足すだけで答えが育ちます。データを集めることと、意味を決めることは、別の仕事です。',
  q3: '同じルールのまま、新しいデータ「ユキ ― 種類は ― シャム」（名前は書かれていない）が追加されました。あわせて、検査の決まり「猫には名前が必須」も掛かっています。言えるのは？',
  q3Options: [
    {
      text: '何も言えない。ユキ用のルールが書かれていないから',
      why: 'ルールは個々の猫ではなく、言葉の意味に対して書かれています。新しいデータにも自動で効きます。',
    },
    {
      text: 'ユキは猫と導けるが、名前の必須違反にもなる',
      why: 'そのとおりです。推論で答えが増えることと、検査で違反が挙がることは、両立します。',
    },
    {
      text: 'ユキは猫と導けるので、検査でも違反にならない',
      why: '導けることと、検査を通ることは別です。名前が書かれていない以上、必須違反は挙がります。',
    },
  ],
  q3Correct: 1,
  recap:
    'ルールは言葉の意味に対して書かれているので、新しいデータにもそのまま効く。推論で導けることと、検査で違反になることは両立する。',
  final: {
    note: 'データの矢印4本はそのままで、意味のルールが足されました。点線の4本が導けるようになり、猫の一覧・日本にいるもの・リンを飼っている人の全部に答えられます。増えたのは答えで、データではありません。3問目のユキ（種類はシャム）を足せば、ユキも猫と導けます。',
    graph: [
      {
        triple: {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '種類は',
          object: { label: 'シャム', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'Aさん', kind: 'thing' },
          predicate: '飼う',
          object: { label: 'リン', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'リン', kind: 'thing' },
          predicate: 'ある場所は',
          object: { label: '尼崎市', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: '尼崎市', kind: 'thing' },
          predicate: 'ある場所は',
          object: { label: '日本', kind: 'thing' },
        },
        kind: 'base',
      },
      {
        triple: {
          subject: { label: 'シャム', kind: 'thing' },
          predicate: 'rdfs:subClassOf（一種である）',
          object: { label: '猫', kind: 'thing' },
        },
        kind: 'rule',
      },
      {
        triple: {
          subject: { label: '飼う', kind: 'thing' },
          predicate: 'rdfs:domain（左はいつも）',
          object: { label: '人', kind: 'thing' },
        },
        kind: 'rule',
      },
      {
        triple: {
          subject: { label: '飼う', kind: 'thing' },
          predicate: 'rdfs:range（右はいつも）',
          object: { label: '猫', kind: 'thing' },
        },
        kind: 'rule',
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
          subject: { label: '飼う', kind: 'thing' },
          predicate: 'owl:inverseOf（裏返しは）',
          object: { label: '飼われている相手は', kind: 'thing' },
        },
        kind: 'rule',
      },
      {
        triple: {
          subject: { label: 'リン', kind: 'thing' },
          predicate: '種類は',
          object: { label: '猫', kind: 'thing' },
        },
        kind: 'inferred',
      },
      {
        triple: {
          subject: { label: 'Aさん', kind: 'thing' },
          predicate: '種類は',
          object: { label: '人', kind: 'thing' },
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
          subject: { label: 'リン', kind: 'thing' },
          predicate: '飼われている相手は',
          object: { label: 'Aさん', kind: 'thing' },
        },
        kind: 'inferred',
      },
    ],
    ttlLabel: TTL_LABEL,
    ttl: `@prefix ex: <https://example.com/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix owl: <http://www.w3.org/2002/07/owl#> .

# データ
ex:リン a ex:シャム .
ex:Aさん ex:飼う ex:リン .
ex:リン ex:ある場所は ex:尼崎市 .
ex:尼崎市 ex:ある場所は ex:日本 .

# 意味のルール（オントロジー）
ex:シャム rdfs:subClassOf ex:猫 .
ex:飼う rdfs:domain ex:人 .
ex:飼う rdfs:range ex:猫 .
ex:ある場所は a owl:TransitiveProperty .
ex:飼う owl:inverseOf ex:飼われている相手は .`,
    queryLabel: '質問',
    query: '',
    ttlNote:
      'データとルールは同じ .ttl に並べて書けますが、別のファイルに分けて持つこともできます。# から行末まではコメントです。「導ける」の4本は書かなくてよく、ルールは言葉の意味に対して効くので、新しいデータにもそのまま使えます。',
  },
};
