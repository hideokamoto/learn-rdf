import { stageOf } from '../../core/stages';
import { Graph, GraphNode } from '../../shared/graph/graph';
import { CheckedItem } from '../../shared/quiz/check-list';
import { WordTone } from '../../shared/quiz/word-button';

/** 文の中の役割。色だけが変わり、言葉そのものは変えない */
export type Ink = 'plain' | 'strong' | 'noun' | 'verb' | 'mark';

export interface Phrase {
  readonly text: string;
  readonly ink: Ink;
}

/** lead は説明、question は問いかけ。並べた順にそのまま出す */
export type BlockKind = 'lead' | 'question';

export interface Block {
  readonly kind: BlockKind;
  readonly parts: readonly Phrase[];
}

export interface Reveal {
  readonly term: string;
  readonly body: readonly Phrase[];
  readonly map: string;
}

export interface Tile {
  readonly word: string;
  readonly tone: WordTone;
}

/** ステップ1だけの形。言葉を順に置いて文を作る */
export interface WordTask {
  readonly caps: readonly string[];
  readonly tiles: readonly Tile[];
  readonly want: readonly Tile[];
  readonly sameKindHint: string;
}

export interface Choice {
  readonly label: readonly Phrase[];
  readonly correct: boolean;
  readonly hint: string;
  /** 外したときに図が変わるなら、その図 */
  readonly board: Graph | null;
}

export interface TutorialStep {
  readonly title: string;
  readonly blocks: readonly Block[];
  /** 最初に見せる図。null なら placeholder を出す */
  readonly board: Graph | null;
  readonly solvedBoard: Graph;
  readonly reveal: Reveal;
  readonly build: WordTask | null;
  readonly options: readonly Choice[];
}

const say = (text: string): Phrase => ({ text, ink: 'plain' });
const key = (text: string): Phrase => ({ text, ink: 'strong' });
const noun = (text: string): Phrase => ({ text, ink: 'noun' });
const verb = (text: string): Phrase => ({ text, ink: 'verb' });
const ask = (text: string): Phrase => ({ text, ink: 'mark' });
const lead = (parts: readonly Phrase[]): Block => ({ kind: 'lead', parts });
const question = (parts: readonly Phrase[]): Block => ({ kind: 'question', parts });

export function turnHint(cap: string): string {
  return 'いまは「' + cap + '」の番です。色を見てみよう。';
}

export const GOAL_TITLE = '学ぶこと：バラバラの文をつないで、質問に答えられる形にする';
export const GOAL_NOTE =
  '説明は先に読みません。まず手を動かして、やった直後に「いま何をしたか」の名前が付きます。';
export const BOARD_CAPTION = 'つながりの図';
export const BOARD_EMPTY = '作った文が、ここに図になります';
export const LAST_LABEL = 'おわりへ →';
export const NEXT_LABEL = '次へ →';
export const END_NAME = 'おわり';

/** 進み具合に出すステップ名。ホームの一覧と同じ並びを使う */
export const STEP_NAMES = stageOf('tut').topics;
export const TOTAL = STEP_NAMES.length;

const WIDE = { title: '文のつながりを表す図', width: 520, height: 330 };
const TALL = { title: '文のつながりを表す図', width: 480, height: 305 };

const CAT: GraphNode = { id: 'cat', label: '猫', x: 100, y: 170 };
const MOUSE: GraphNode = { id: 'mouse', label: 'ねずみ', x: 280, y: 170 };
const CHEESE: GraphNode = { id: 'cheese', label: 'チーズ', x: 455, y: 170 };
const BIRD: GraphNode = { id: 'bird', label: '鳥', x: 100, y: 60, tone: 'dim' };
const SKY: GraphNode = { id: 'sky', label: '空', x: 280, y: 60, tone: 'dim' };
const BLOOM: GraphNode = { id: 'bloom', label: '花', x: 435, y: 70 };
const SING: GraphNode = { id: 'sing', label: '歌', x: 435, y: 244 };

const CHASE = { from: 'cat', to: 'mouse', label: '追う' };
const EAT = { from: 'mouse', to: 'cheese', label: '食べる' };
const BLOSSOM = { from: 'tree', to: 'bloom', label: '咲かせる' };
const SONG = { from: 'person', to: 'sing', label: '歌う' };

/** ステップ1 正解後・ステップ2 最初 */
const ONE_LINE: Graph = { ...WIDE, nodes: [CAT, MOUSE], edges: [CHASE] };

/** ステップ2 で「鳥 は 空 を 飛ぶ」を押したとき */
const APART: Graph = {
  ...WIDE,
  nodes: [CAT, MOUSE, BIRD, SKY],
  edges: [CHASE, { from: 'bird', to: 'sky', label: '飛ぶ', tone: 'dim' }],
};

/** ステップ2 正解後。重なった「ねずみ」に目を向ける */
const JOINED: Graph = {
  ...WIDE,
  nodes: [CAT, { ...MOUSE, tone: 'lit' }, CHEESE],
  edges: [CHASE, EAT],
};

/** ステップ3 最初 */
const TRAIL: Graph = { ...WIDE, nodes: [CAT, MOUSE, CHEESE], edges: [CHASE, EAT] };

/** ステップ3 正解後・おわり。たどった道筋が光る */
const TRACED: Graph = {
  ...WIDE,
  nodes: [
    { ...CAT, tone: 'lit' },
    { ...MOUSE, tone: 'lit' },
    { ...CHEESE, tone: 'lit' },
  ],
  edges: [
    { ...CHASE, tone: 'lit' },
    { ...EAT, tone: 'lit' },
  ],
};

/** ステップ4 最初。1つの「さくら」に2つの文がぶら下がっている */
const ONE_SAKURA: Graph = {
  ...TALL,
  nodes: [{ id: 'sakura', label: 'さくら', x: 250, y: 157 }, BLOOM, SING],
  edges: [
    { from: 'sakura', to: 'bloom', label: '咲かせる' },
    { from: 'sakura', to: 'sing', label: '歌う' },
  ],
};

/** ステップ4 正解後。IDで2つに分かれる */
const TWO_SAKURA: Graph = {
  ...TALL,
  nodes: [
    { id: 'tree', label: 'さくら', x: 135, y: 78, badge: 'ID: sakura-tree' },
    { id: 'person', label: 'さくら', x: 135, y: 225, badge: 'ID: sakura-person' },
    BLOOM,
    SING,
  ],
  edges: [BLOSSOM, SONG],
};

const NAME_OF: GraphNode = { id: 'name', label: '「ミケ」', x: 370, y: 90, shape: 'value' };
const AGE_OF: GraphNode = { id: 'age', label: '3歳', x: 370, y: 252, shape: 'value' };
const MIKE: GraphNode = { id: 'cat', label: '猫', x: 140, y: 170 };
const FACTS = [
  { from: 'cat', to: 'name', label: '名前' },
  { from: 'cat', to: 'age', label: '年齢' },
];

/** ステップ5 最初 */
const VALUES: Graph = { ...WIDE, nodes: [MIKE, NAME_OF, AGE_OF], edges: FACTS };

/** ステップ5 正解後。先へ進めるのは猫だけ */
const VALUES_LIT: Graph = {
  ...WIDE,
  nodes: [{ ...MIKE, tone: 'lit' }, NAME_OF, AGE_OF],
  edges: FACTS,
};

const KIND_OF = 'は〜の一種';
const SORT_CAT: GraphNode = { id: 'cat', label: '猫', x: 50, y: 170 };
const MAMMAL: GraphNode = { id: 'mammal', label: '哺乳類', x: 260, y: 170 };
const ANIMAL: GraphNode = { id: 'animal', label: '動物', x: 470, y: 170 };
const SORTS = [
  { from: 'cat', to: 'mammal', label: KIND_OF },
  { from: 'mammal', to: 'animal', label: KIND_OF },
];

/** ステップ6 最初 */
const KINDS: Graph = { ...WIDE, nodes: [SORT_CAT, MAMMAL, ANIMAL], edges: SORTS };

/** ステップ6 正解後。2本たどれば答えが出る */
const KINDS_LIT: Graph = {
  ...WIDE,
  nodes: [
    { ...SORT_CAT, tone: 'lit' },
    { ...MAMMAL, tone: 'lit' },
    { ...ANIMAL, tone: 'lit' },
  ],
  edges: [
    { from: 'cat', to: 'mammal', label: KIND_OF, tone: 'lit' },
    { from: 'mammal', to: 'animal', label: KIND_OF, tone: 'lit' },
  ],
};

const MAKE_ONE: WordTask = {
  caps: ['だれが', 'どうする', 'なにを'],
  tiles: [
    { word: '追う', tone: 'verb' },
    { word: 'ねずみ', tone: 'noun' },
    { word: '猫', tone: 'noun' },
    { word: '寝る', tone: 'verb' },
  ],
  want: [
    { word: '猫', tone: 'noun' },
    { word: '追う', tone: 'verb' },
    { word: 'ねずみ', tone: 'noun' },
  ],
  sameKindHint: 'それも文にはなりますが、まずは「猫がねずみを追う」で作ってみよう。',
};

export const STEPS: readonly TutorialStep[] = [
  {
    title: 'カードを順に押して、文を1つ作ろう',
    blocks: [lead([say('「だれが」「どうする」「なにを」の順に、合うカードを押してください。')])],
    board: null,
    solvedBoard: ONE_LINE,
    reveal: {
      term: 'トリプル（3つ組）',
      body: [
        say('いま作った「猫 ―追う→ ねずみ」が、情報の最小単位です。'),
        key('主語・述語・目的語'),
        say('の3つで1文。これを'),
        key('トリプル'),
        say('と呼びます。文章をこの形に割って持つのが、すべての出発点です。'),
      ],
      map: '主語: 猫　述語: 追う　目的語: ねずみ',
    },
    build: MAKE_ONE,
    options: [],
  },
  {
    title: 'もう1文、足してみよう',
    blocks: [
      lead([
        say('どちらの文を足すと、いまの図と'),
        key('つながる'),
        say('でしょう。押して確かめてください。'),
      ]),
    ],
    board: ONE_LINE,
    solvedBoard: JOINED,
    reveal: {
      term: 'グラフとノード',
      body: [
        say('「ねずみ」が両方の文にいるので、2文は1つの図になりました。丸が'),
        key('ノード'),
        say('（もの）、矢印が関係、全体が'),
        key('グラフ'),
        say('です。同じものを同じ丸で表すから、文が増えるほど図が育ちます。'),
      ],
      map: '猫 ―追う→ ねずみ ―食べる→ チーズ',
    },
    build: null,
    options: [
      {
        label: [noun('鳥'), say(' は '), noun('空'), say(' を '), verb('飛ぶ')],
        correct: false,
        hint: '置けましたが、共通の言葉がないので図はバラバラのままです。もう一方を押してみよう。',
        board: APART,
      },
      {
        label: [noun('ねずみ'), say(' は '), noun('チーズ'), say(' を '), verb('食べる')],
        correct: true,
        hint: '',
        board: null,
      },
    ],
  },
  {
    title: '図をたどって、質問に答えよう',
    blocks: [
      question([say('猫が追うものは、'), ask('何を'), say('食べる？')]),
      lead([say('答えだと思うものを押してください。図の矢印を順にたどると見つかります。')]),
    ],
    board: TRAIL,
    solvedBoard: TRACED,
    reveal: {
      term: 'クエリ（問い合わせ）',
      body: [
        say('いまやった「矢印をたどって答えを探す」が'),
        key('クエリ'),
        say('です。質問は「猫 ―追う→ '),
        key('?x'),
        say('、?x ―食べる→ '),
        key('?y'),
        say(
          '」という型で書けます。図の中で型に合う場所を探すと、?x＝ねずみ、?y＝チーズと埋まります。',
        ),
      ],
      map: '猫 ―追う→ ?x　／　?x ―食べる→ ?y　→　?y = チーズ',
    },
    build: null,
    options: [
      {
        label: [say('猫')],
        correct: false,
        hint: '猫から矢印をたどってみよう。猫 ―追う→ ？ ―食べる→ ？',
        board: null,
      },
      { label: [say('チーズ')], correct: true, hint: '', board: null },
      {
        label: [say('ねずみ')],
        correct: false,
        hint: 'ねずみは途中の「猫が追うもの」です。そこからもう1つ矢印をたどろう。',
        board: null,
      },
    ],
  },
  {
    title: 'この図、おかしくないですか',
    blocks: [
      lead([
        say(
          '「さくらは花を咲かせる」と「さくらは歌を歌う」を足したら、歌う木ができてしまいました。どう直しますか。',
        ),
      ]),
    ],
    board: ONE_SAKURA,
    solvedBoard: TWO_SAKURA,
    reveal: {
      term: 'IRI（ものごとのID）',
      body: [
        say(
          '名前が同じでも、別のものは別の丸にします。そのために各ノードには表示名とは別に、世界で1つの',
        ),
        key('IRI'),
        say('というIDを付けます。「同じものかどうか」は名前ではなくIDで決まります。'),
      ],
      map: 'sakura-tree（さくら・木）　／　sakura-person（さくら・人）',
    },
    build: null,
    options: [
      {
        label: [say('そのまま1つの「さくら」にしておく')],
        correct: false,
        hint: 'このままだと「花を咲かせるものが歌う」という、嘘の答えが返ってきます。',
        board: null,
      },
      { label: [say('木のさくらと、人のさくらを分ける')], correct: true, hint: '', board: null },
    ],
  },
  {
    title: 'さらに文を足せるのは、どちら',
    blocks: [
      lead([
        say(
          '「猫の名前はミケ」「猫の年齢は3歳」を足しました。この先に、もう1文つなげられるのはどちらでしょう。',
        ),
      ]),
    ],
    board: VALUES,
    solvedBoard: VALUES_LIT,
    reveal: {
      term: 'リテラル（値）',
      body: [
        say('「ミケ」「3歳」のような値は'),
        key('リテラル'),
        say(
          'と呼ばれ、矢印の先で終わります。文の主語にはなれません。つながりが続くのは、IDを持つノードだけです。だから図では四角で描いています。',
        ),
      ],
      map: '猫 ―名前→ 「ミケ」（ここで終わり）',
    },
    build: null,
    options: [
      {
        label: [say('「ミケ」や「3歳」から、さらに文を足せる')],
        correct: false,
        hint: '「3歳は〜する」という文は作れませんね。値は行き止まりです。',
        board: null,
      },
      {
        label: [say('どちらからも足せない。足すなら猫から')],
        correct: true,
        hint: '',
        board: null,
      },
    ],
  },
  {
    title: '書いていないのに、答えられますか',
    blocks: [
      lead([say('図にあるのは「猫は哺乳類の一種」「哺乳類は動物の一種」の2文だけです。')]),
      question([say('猫は、'), ask('動物'), say('ですか？')]),
    ],
    board: KINDS,
    solvedBoard: KINDS_LIT,
    reveal: {
      term: '推論（インファレンス）',
      body: [
        say('「〜の一種」はたどれる関係なので、「猫は動物の一種」という文が'),
        key('書かれていなくても導けます'),
        say('。これが'),
        key('推論'),
        say('です。文を足すたびに、答えられる質問が自動で増えていきます。'),
      ],
      map: '猫 ―一種→ 哺乳類 ―一種→ 動物　⇒　猫 ―一種→ 動物',
    },
    build: null,
    options: [
      {
        label: [say('書いていないので、答えられない')],
        correct: false,
        hint: '矢印を2つたどってみよう。猫 → 哺乳類 → ？',
        board: null,
      },
      { label: [say('はい、動物です')], correct: true, hint: '', board: null },
    ],
  },
];

export const FINISH_TITLE = '手を動かした分だけ、名前が付きました';
export const FINISH_NOTE = 'この6つの動きが、そのままRDFで情報を扱うときの動きです。';
export const AGAIN_LABEL = '最初からもう一度';
export const FINISH_BOARD = TRACED;
export const FINISH_ITEMS: readonly CheckedItem[] = [
  { name: '文を3つに割って作った' },
  { name: '同じもので文同士をつないだ' },
  { name: '図をたどって質問に答えた' },
  { name: '同じ名前の別のものを分けた' },
  { name: '値が行き止まりだと確かめた' },
  { name: '書いてない答えを導いた' },
];
