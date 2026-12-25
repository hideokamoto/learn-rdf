import { Graph } from '../../shared/graph/graph';
import { WordTone } from '../../shared/quiz/word-button';

/**
 * 6問の中身。答え方は3通りしかない。
 * fill は枠に順に入れる、one は1つ選ぶ、many は当てはまるものを全部選ぶ。
 * 採点はこの mode と answer だけで決まるので、問題番号で分かれる処理はない
 */
export type Mode = 'fill' | 'one' | 'many';

/** 枠の並べ方。横一列、質問パターン、猫のカード */
export type FillLayout = 'slots' | 'pattern' | 'cards';
export type CatFace = 'home' | 'neighbor';
export type ShapeForm = 'oval' | 'rect';

/** 押して使うカード。word は採点用、text は見せ方 */
export interface Card {
  readonly word: string;
  readonly text: string;
  readonly tone: WordTone;
}

/** 言葉を入れる枠。aria は旧版と同じ読み上げ名 */
export interface Slot {
  readonly aria: string;
  readonly empty: string;
  readonly tone?: WordTone;
  /** 枠の前に置く矢印や述語 */
  readonly before?: string;
  readonly cap?: string;
  readonly note?: string;
  readonly face?: CatFace;
  readonly name?: string;
  readonly where?: string;
}

/** 文の中の1語。word があれば押せる */
export interface Cell {
  readonly text: string;
  readonly word?: string;
  readonly tone?: WordTone;
  readonly after?: string;
}

export interface Row {
  readonly cells: readonly Cell[];
}

export interface ShapeNote {
  readonly form: ShapeForm;
  readonly sample: string;
  readonly text: string;
}

/** 正解したあとに開く部分 */
export interface Reveal {
  readonly cap?: string;
  readonly graph?: Graph;
  readonly notes?: readonly ShapeNote[];
}

export interface FillBoard {
  readonly kind: 'fill';
  readonly layout: FillLayout;
  readonly slots: readonly Slot[];
  readonly bank: string;
  readonly cards: readonly Card[];
  readonly lead?: string;
  readonly cap?: string;
  readonly graph?: Graph;
}

export interface RowBoard {
  readonly kind: 'rows';
  readonly rows: readonly Row[];
}

export interface ChoiceBoard {
  readonly kind: 'choices';
  readonly premise: readonly string[];
  readonly rule: string;
  readonly group: string;
  readonly options: readonly Card[];
}

export type Board = FillBoard | RowBoard | ChoiceBoard;

export interface Question {
  readonly concept: string;
  readonly title: string;
  readonly inst: string;
  readonly mode: Mode;
  /** 正解。順に並べて「|」でつないだもの */
  readonly answer: string;
  readonly hint: string;
  readonly wrong: string;
  /** 2回目の間違いで足す一言 */
  readonly wrong2: string;
  readonly ok: string;
  readonly proved: string;
  readonly board: Board;
  readonly reveal?: Reveal;
}

export function fillOf(board: Board | undefined): FillBoard | undefined {
  return board?.kind === 'fill' ? board : undefined;
}

export function rowsOf(board: Board | undefined): RowBoard | undefined {
  return board?.kind === 'rows' ? board : undefined;
}

export function choicesOf(board: Board | undefined): ChoiceBoard | undefined {
  return board?.kind === 'choices' ? board : undefined;
}

const CHAIN: Graph = {
  title: '猫からねずみへ追う、ねずみからケーキへ食べる、というグラフ',
  width: 520,
  height: 145,
  nodes: [
    { id: 'cat', label: '猫', x: 62, y: 70 },
    { id: 'mouse', label: 'ねずみ', x: 260, y: 70, tone: 'lit' },
    { id: 'cake', label: 'ケーキ', x: 458, y: 70 },
  ],
  edges: [
    { from: 'cat', to: 'mouse', label: '追う' },
    { from: 'mouse', to: 'cake', label: '食べる' },
  ],
};

const QUERY_GRAPH: Graph = {
  title: '猫はねずみを追い、ねずみはケーキを食べ、猫はチーズが好き、というグラフ',
  width: 520,
  height: 250,
  nodes: [
    { id: 'cat', label: '猫', x: 62, y: 66 },
    { id: 'mouse', label: 'ねずみ', x: 260, y: 66 },
    { id: 'cake', label: 'ケーキ', x: 458, y: 66 },
    { id: 'cheese', label: 'チーズ', x: 458, y: 196 },
  ],
  edges: [
    { from: 'cat', to: 'mouse', label: '追う' },
    { from: 'mouse', to: 'cake', label: '食べる' },
    { from: 'cat', to: 'cheese', label: '好き', bend: 30 },
  ],
};

const INFER_GRAPH: Graph = {
  title: 'ミケから猫、猫から哺乳類への実線と、ミケから哺乳類への破線',
  width: 520,
  height: 155,
  nodes: [
    { id: 'mike', label: 'ミケ', x: 62, y: 62 },
    { id: 'cat', label: '猫', x: 260, y: 62 },
    { id: 'mammal', label: '哺乳類', x: 458, y: 62 },
  ],
  edges: [
    { from: 'mike', to: 'cat', label: '種類' },
    { from: 'cat', to: 'mammal', label: '上位' },
    { from: 'mike', to: 'mammal', label: '推論で得た文', tone: 'derived', bend: 34 },
  ],
};

const TRIPLE: Question = {
  concept: 'トリプル',
  title: 'バラバラの言葉を、文の形に並べよう',
  inst: '下の言葉をタップして、主語・述語・目的語の順に入れてください。入れた言葉はタップで戻せます。',
  mode: 'fill',
  answer: 'ねずみ|食べる|ケーキ',
  hint: '枠の順番は「だれが → どうする → なにを」です。日本語の語順とは違うので注意してください。',
  wrong:
    'その並びでは文として読めません。主語（だれが）→述語（どうする）→目的語（なにを）の順に、読める文になるか確かめてください。',
  wrong2: 'ヒント：食べる側が主語、食べられる側が目的語です。',
  ok: '「ねずみは ケーキを 食べる」。文を主語・述語・目的語の3つに分けたものが、トリプルです。RDFの情報は、全部この形で持ちます。',
  proved: '文を主語・述語・目的語の3つに分けられた',
  board: {
    kind: 'fill',
    layout: 'slots',
    bank: '言葉カード',
    slots: [
      { aria: '主語の枠', empty: '？', cap: '主語', note: 'だれ・なにが', tone: 'noun' },
      { aria: '述語の枠', empty: '？', cap: '述語', note: 'どうする', before: '→', tone: 'verb' },
      { aria: '目的語の枠', empty: '？', cap: '目的語', note: 'なにを', before: '→', tone: 'name' },
    ],
    cards: [
      { word: 'ケーキ', text: 'ケーキ', tone: 'plain' },
      { word: '食べる', text: '食べる', tone: 'plain' },
      { word: 'ねずみ', text: 'ねずみ', tone: 'plain' },
    ],
  },
};

const GRAPH_NODE: Question = {
  concept: 'グラフとノード',
  title: '2つの文をつなぐ言葉はどれ？',
  inst: 'この2つの文は、同じ言葉を共有する場所でつながります。つなぎ目になる言葉をタップしてください。',
  mode: 'one',
  answer: 'ねずみ',
  hint: '2つの文の両方に出てくる言葉が1つだけあります。それがつなぎ目です。',
  wrong:
    'その言葉は片方の文にしか出てきません。つなぎ目になるのは、両方の文に共通して出てくる言葉です。',
  wrong2: 'ヒント：追われている側が、次の文では食べる側になっています。',
  ok: '「ねずみ」が両方の文にあるので、2つのトリプルが1つの図につながりました。言葉の置き場所がノード、つながった図全体がグラフです。',
  proved: '共通のノードで2つの文をつなげられた',
  board: {
    kind: 'rows',
    rows: [
      {
        cells: [
          { text: '猫', word: '猫', tone: 'noun', after: 'は' },
          { text: 'ねずみ', word: 'ねずみ', tone: 'noun', after: 'を' },
          { text: '追う', word: '追う', tone: 'verb' },
        ],
      },
      {
        cells: [
          { text: 'ねずみ', word: 'ねずみ', tone: 'noun', after: 'は' },
          { text: 'ケーキ', word: 'ケーキ', tone: 'noun', after: 'を' },
          { text: '食べる', word: '食べる', tone: 'verb' },
        ],
      },
    ],
  },
  reveal: { cap: 'つながると、こうなります', graph: CHAIN },
};

const QUERY: Question = {
  concept: 'クエリ',
  title: '質問の「？」に入るものを、図から探そう',
  inst: '質問は「猫が追うものは、何を食べるか」。下のパターンの？を、図の矢印をたどって埋めてください。言葉カードをタップすると順に入ります。',
  mode: 'fill',
  answer: 'ねずみ|ケーキ',
  hint: '「猫 —追う→」の先にあるものから、「—食べる→」の先をたどってください。「好き」の矢印は使いません。',
  wrong:
    'その道筋では質問に答えられません。図の「追う」と「食べる」の矢印だけを、向きのまま順にたどってください。',
  wrong2: 'ヒント：1つ目の？は追われているもの、答えはそれが食べるものです。',
  ok: '答えは「ケーキ」。「？」を含むパターンをグラフに当てはめて、？に入るものを取り出すのがクエリです。質問の形を先に決めて、図に探させるわけです。',
  proved: '「？」のパターンで答えを取り出せた',
  board: {
    kind: 'fill',
    layout: 'pattern',
    lead: '猫',
    cap: '質問パターン',
    bank: '言葉カード',
    graph: QUERY_GRAPH,
    slots: [
      { aria: '1つ目の疑問符の枠', empty: '？', before: '—追う→' },
      { aria: '答えの枠', empty: '？答え', before: '—食べる→' },
    ],
    cards: [
      { word: 'チーズ', text: 'チーズ', tone: 'plain' },
      { word: 'ねずみ', text: 'ねずみ', tone: 'plain' },
      { word: 'ケーキ', text: 'ケーキ', tone: 'plain' },
      { word: '猫', text: '猫', tone: 'plain' },
    ],
  },
};

const IRI: Question = {
  concept: 'IRI',
  title: '同じ名前の2匹を、区別できるようにしよう',
  inst: 'どちらも名前は「ミケ」ですが、別の猫です。下の名札をタップして、うちのミケ、となりのミケの順に付けてください。',
  mode: 'fill',
  answer: 'ex:mike-home|ex:mike-neighbor',
  hint: '名札は、どちらの猫かまで分かるものが必要です。home（うち）と neighbor（となり）に注目してください。',
  wrong:
    'その付け方では2匹を区別できません。名前が同じでも、名札は1匹ごとに別で、どちらか分かるものが必要です。',
  wrong2: 'ヒント：ex:mike だけでは、どちらのミケか決められません。',
  ok: '名前はどちらも「ミケ」のままで構いません。IRIという名札が違えば、別のものとして扱えます。IRIは世界で重ならない名前です。',
  proved: '同じ名前のものを名札で区別できた',
  board: {
    kind: 'fill',
    layout: 'cards',
    bank: '名札カード',
    slots: [
      {
        aria: 'うちのミケの名札の枠',
        empty: '名札なし',
        face: 'home',
        name: 'ミケ',
        where: 'うちの猫',
      },
      {
        aria: 'となりのミケの名札の枠',
        empty: '名札なし',
        face: 'neighbor',
        name: 'ミケ',
        where: 'となりの家の猫',
      },
    ],
    cards: [
      { word: 'ex:mike', text: 'ex:mike', tone: 'name' },
      { word: 'ex:mike-neighbor', text: 'ex:mike-neighbor', tone: 'name' },
      { word: 'ex:mike-home', text: 'ex:mike-home', tone: 'name' },
    ],
  },
};

const LITERAL: Question = {
  concept: 'リテラル',
  title: '先へつながれない「値で終わるもの」を選ぼう',
  inst: '3つの文の右側のうち、その先に文をつなげられないものを全部タップしてください。',
  mode: 'many',
  answer: 'ミケ|3',
  hint: '「ねずみは ケーキを 食べる」のように主語になれるものは、先へつながります。主語になれないものが値です。',
  wrong:
    '選び方が違います。文字列や数値は値そのもので終わり、先へつながりません。主語になれるものは値ではありません。',
  wrong2: 'ヒント：“ミケ”と3は主語になれません。ねずみは主語になれます。',
  ok: '“ミケ”と3はリテラルです。文字列や数値の値そのもので、主語にはなれず、先へ文をつなげられません。ねずみは主語になれるので、先へつながります。',
  proved: '値で終わるものを見分けられた',
  board: {
    kind: 'rows',
    rows: [
      {
        cells: [
          { text: '猫', tone: 'noun', after: '—' },
          { text: '名前', tone: 'verb', after: '→' },
          { text: '“ミケ”', word: 'ミケ' },
        ],
      },
      {
        cells: [
          { text: '猫', tone: 'noun', after: '—' },
          { text: '年齢', tone: 'verb', after: '→' },
          { text: '3', word: '3' },
        ],
      },
      {
        cells: [
          { text: '猫', tone: 'noun', after: '—' },
          { text: '追う', tone: 'verb', after: '→' },
          { text: 'ねずみ', word: 'ねずみ' },
        ],
      },
    ],
  },
  reveal: {
    notes: [
      { form: 'oval', sample: 'ねずみ', text: '主語になれる：先へつながる' },
      { form: 'rect', sample: '“ミケ”・3', text: 'リテラル：主語になれず、値で終わる' },
    ],
  },
};

const INFERENCE: Question = {
  concept: '推論',
  title: '書かれていない文を、導いてみよう',
  inst: '分かっているのはこの2つの文だけです。ここから新しく言える文を1つ選んでください。',
  mode: 'one',
  answer: 'correct',
  hint: 'ミケ → 猫 → 哺乳類と、矢印の向きのまま2段たどってください。逆向きにはたどれません。',
  wrong:
    'その文は導けません。矢印は逆向きにたどれませんし、「猫である」ことと「その猫そのもの」は別です。',
  wrong2: 'ヒント：ミケから出発して、種類→上位と2段進んだ先が答えです。',
  ok: '「ミケは哺乳類である」は、どこにも書かれていなかった文です。決まりを使って新しいトリプルを導くのが推論で、導いた文もグラフに足せます。',
  proved: '書かれていない文を導けた',
  board: {
    kind: 'choices',
    premise: ['ミケは 猫である', '猫は 哺乳類である'],
    rule: '決まり：種類の上位は、そのまま引き継がれます',
    group: '導ける文の選択肢',
    options: [
      { word: 'reverse', text: '哺乳類は ミケである', tone: 'plain' },
      { word: 'correct', text: 'ミケは 哺乳類である', tone: 'plain' },
      { word: 'swap', text: '猫は ミケである', tone: 'plain' },
    ],
  },
  reveal: { cap: '破線が、推論で新しく得た文です', graph: INFER_GRAPH },
};

/** 並び順がそのまま出題順。進み具合の目盛りもこの順に並ぶ */
export const QUESTIONS: readonly Question[] = [TRIPLE, GRAPH_NODE, QUERY, IRI, LITERAL, INFERENCE];

export const CONCEPTS: readonly string[] = QUESTIONS.map((question) => question.concept);
