import { StageKey } from './progress/stage-key';

export interface StageInfo {
  readonly key: StageKey;
  readonly path: string;
  readonly name: string;
  readonly title: string;
  readonly summary: string;
  readonly topics: readonly string[];
  readonly volume: string;
}

/** 並び順がそのまま学ぶ順番。「次のステージ」もここから決まる */
export const STAGES: readonly StageInfo[] = [
  {
    key: 'tut',
    path: '/tutorial',
    name: 'チュートリアル',
    title: '文をつないで、質問に答える',
    summary:
      '説明は先に読みません。カードを押して文を作り、つなぎ、図をたどって質問に答えます。やった直後に、その動きの名前が付きます。',
    topics: [
      '文を作る',
      '文をつなげる',
      '質問に答える',
      '同じ名前を分ける',
      '値で止める',
      '書いてない答えを出す',
    ],
    volume: '全6ステップ',
  },
  {
    key: 's1',
    path: '/stage1',
    name: 'ステージ1',
    title: '手を動かして確認する',
    summary:
      'チュートリアルでやった6つの項目を、今度は自分で解きます。正解するまで次へ進めませんが、間違えたらその場で理由が出ます。',
    topics: ['トリプル', 'グラフとノード', 'クエリ', 'IRI', 'リテラル', '推論'],
    volume: '全6問',
  },
  {
    key: 's2',
    path: '/stage2',
    name: 'ステージ2',
    title: '予想して、裏切られる',
    summary:
      '各問、まず予想を固定してから実際に動かして確かめます。表や名簿の常識が裏切られる場所に、RDFの効きどころがあります。',
    topics: [
      'グラフマージ',
      '開世界仮説',
      'リンクを逆にたどる',
      '述語も自由に作れる',
      'リテラルは行き止まり',
      '推論 × マージ',
    ],
    volume: '全6問',
  },
  {
    key: 's3',
    path: '/stage3',
    name: 'ステージ3',
    title: '書かれていないものを扱う',
    summary:
      '1項目3問です。なぜ必要かに気づき、平たい言葉の操作で解決を体験し、最後に用語と記法で解きます。解いたらグラフとTurtle（.ttl）の姿も見えます。',
    topics: [
      '空白ノード',
      '言語タグ',
      '型つきリテラル',
      'FILTER',
      'OPTIONAL',
      'owl:sameAs',
      '総合',
    ],
    volume: '全7項目 × 3問',
  },
  {
    key: 's4',
    path: '/stage4',
    name: 'ステージ4',
    title: '意味のルールを足す',
    summary:
      'データはそのままに、言葉の意味のルールを足していきます。ルールから導ける文と、検査で弾かれる文の違いまで扱います。',
    topics: [
      'クラスとサブクラス',
      'domain と range',
      '推移性',
      '逆関係',
      '対称性',
      'SHACL',
      'オントロジー',
    ],
    volume: '全7項目 × 3問',
  },
];

const BY_KEY = Object.fromEntries(STAGES.map((stage) => [stage.key, stage])) as Readonly<
  Record<StageKey, StageInfo>
>;

export function stageOf(key: StageKey): StageInfo {
  return BY_KEY[key];
}

export function stageAfter(key: StageKey): StageInfo | undefined {
  return STAGES[STAGES.findIndex((stage) => stage.key === key) + 1];
}
