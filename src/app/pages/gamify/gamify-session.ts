export type Tone = 'none' | 'ok' | 'ng';
type CardRarity = 'N' | 'R' | 'SR';

export interface RushQuestion {
  readonly subject: string;
  readonly object: string;
  readonly answer: string;
  readonly choices: readonly string[];
  readonly lesson: string;
}

export const RUSH_QUESTIONS: readonly RushQuestion[] = [
  { subject: 'ねずみ', object: 'ケーキ', answer: '食べる', choices: ['食べる', '飛ぶ', '読む'], lesson: '主語・述語・目的語の3つで1つの文になる' },
  { subject: 'ミケ', object: 'ねずみ', answer: '追いかける', choices: ['返信する', '追いかける', '印刷する'], lesson: '関係を表す言葉が述語になる' },
  { subject: 'ミケ', object: '京都', answer: '住む', choices: ['住む', '支払う', '起動する'], lesson: 'もの・ひとのあいだの線がグラフになる' },
  { subject: '京都', object: '日本', answer: '含まれる', choices: ['含まれる', '変換する', '削除する'], lesson: '名前のあるもの同士は矢印でつながる' },
  { subject: 'ねこ', object: '動物', answer: '種類', choices: ['種類', '音量', '価格'], lesson: '分類も同じトリプルで書ける' },
  { subject: '動物', object: '生きもの', answer: '上位', choices: ['上位', '真逆', '複製'], lesson: '上位の関係から、書いていない文を導ける' },
];

export interface RushState {
  readonly index: number;
  readonly score: number;
  readonly combo: number;
  readonly bestCombo: number;
  readonly hits: number;
  readonly misses: number;
  readonly lastTone: Tone;
  readonly finished: boolean;
}

export function startRush(): RushState {
  return { index: 0, score: 0, combo: 0, bestCombo: 0, hits: 0, misses: 0, lastTone: 'none', finished: false };
}

export function rushPrompt(state: RushState): RushQuestion | undefined {
  return state.finished ? undefined : RUSH_QUESTIONS[state.index];
}

export function answerRush(state: RushState, choice: string): RushState {
  const question = rushPrompt(state);
  return question ? judgeRush(state, question, choice) : state;
}

function judgeRush(state: RushState, question: RushQuestion, choice: string): RushState {
  return choice === question.answer ? correctRush(state) : wrongRush(state);
}

function correctRush(state: RushState): RushState {
  const combo = state.combo + 1;
  const index = state.index + 1;
  return { ...state, index, combo, bestCombo: Math.max(state.bestCombo, combo), score: state.score + 100 + state.combo * 40, hits: state.hits + 1, lastTone: 'ok', finished: index >= RUSH_QUESTIONS.length };
}

function wrongRush(state: RushState): RushState {
  const index = state.index + 1;
  return { ...state, index, combo: 0, misses: state.misses + 1, lastTone: 'ng', finished: index >= RUSH_QUESTIONS.length };
}

export interface CollectionCard {
  readonly id: string;
  readonly name: string;
  readonly rarity: CardRarity;
  readonly text: string;
}

export const COLLECTION_CARDS: readonly CollectionCard[] = [
  { id: 'triple', name: 'トリプル', rarity: 'N', text: '主語・述語・目的語の1文。世界を足していく最小単位。' },
  { id: 'node', name: 'ノード', rarity: 'N', text: 'グラフの点。もの・ひと・値が置かれる。' },
  { id: 'edge', name: 'エッジ', rarity: 'N', text: 'ノード同士を結ぶ関係の線。述語が名前になる。' },
  { id: 'iri', name: 'IRI', rarity: 'R', text: '世界中で重ならない名札。同じ名前なら同じもの。' },
  { id: 'literal', name: 'リテラル', rarity: 'R', text: '数・文字・日付などの値。そこから先へは進めない。' },
  { id: 'inference', name: '推論', rarity: 'SR', text: 'ルールとグラフから、書いていない答えを導く力。' },
];

export interface CollectionQuestion {
  readonly title: string;
  readonly choices: readonly string[];
  readonly answer: string;
  readonly fact: string;
}

export const COLLECTION_QUESTIONS: readonly CollectionQuestion[] = [
  { title: 'RDFの1文として正しい並びはどれ？', choices: ['主語 → 述語 → 目的語', '述語 → 目的語 → 主語', '目的語 → 主語 → 述語'], answer: '主語 → 述語 → 目的語', fact: 'トリプルは「何が・どう関係する・何と」の順で読む' },
  { title: 'グラフで矢印の名前になるものはどれ？', choices: ['述語', '句点', '改行'], answer: '述語', fact: '述語は関係の名前。エッジのラベルになる' },
  { title: '同じものだと分かる名札はどれ？', choices: ['IRI', '空白', '並び順'], answer: 'IRI', fact: '同じIRIなら、別々のデータでも同じものを指す' },
  { title: 'これ以上リンクをたどれない値はどれ？', choices: ['リテラル', 'ノード', 'サブクラス'], answer: 'リテラル', fact: 'リテラルは行き止まり。主語にもならない' },
];

export interface CollectionState {
  readonly question: number;
  readonly shards: number;
  readonly xp: number;
  readonly opened: number;
  readonly collection: readonly string[];
  readonly lastCard: string | null;
  readonly lastDuplicate: boolean;
  readonly lastTone: Tone;
  readonly lastFact: string | null;
}

export function startCollection(): CollectionState {
  return { question: 0, shards: 2, xp: 0, opened: 0, collection: [], lastCard: null, lastDuplicate: false, lastTone: 'none', lastFact: null };
}

export function collectionQuestionOf(state: CollectionState): CollectionQuestion {
  return COLLECTION_QUESTIONS[state.question % COLLECTION_QUESTIONS.length];
}

export function answerCollection(state: CollectionState, choice: string): CollectionState {
  const question = collectionQuestionOf(state);
  return choice === question.answer ? correctCollection(state, question.fact) : { ...state, lastTone: 'ng' };
}

function correctCollection(state: CollectionState, fact: string): CollectionState {
  return { ...state, question: state.question + 1, shards: state.shards + 1, xp: state.xp + 10, lastTone: 'ok', lastFact: fact };
}

export function canOpenCollectionPack(state: CollectionState): boolean {
  return state.shards >= 3;
}

export function openCollectionPack(state: CollectionState): CollectionState {
  return canOpenCollectionPack(state) ? openedCollectionPack(state) : state;
}

function openedCollectionPack(state: CollectionState): CollectionState {
  const card = COLLECTION_CARDS[state.opened % COLLECTION_CARDS.length];
  const duplicate = state.collection.includes(card.id);
  return { ...state, shards: state.shards - 3, xp: state.xp + (duplicate ? 80 : 0), opened: state.opened + 1, collection: duplicate ? state.collection : [...state.collection, card.id], lastCard: card.id, lastDuplicate: duplicate };
}

export function collectionCardOf(state: CollectionState): CollectionCard | undefined {
  return COLLECTION_CARDS.find((card) => card.id === state.lastCard);
}

export type DungeonNode = 'cat' | 'fish' | 'home' | 'person' | 'key' | 'chest';

export const DUNGEON_NODE_NAMES: Readonly<Record<DungeonNode, string>> = {
  cat: 'ねこ',
  fish: 'さかな',
  home: 'いえ',
  person: 'ひと',
  key: 'カギ',
  chest: '宝箱',
};

interface DungeonEdge {
  readonly from: DungeonNode;
  readonly to: DungeonNode;
  readonly predicate: string;
}

const DUNGEON_EDGES: readonly DungeonEdge[] = [
  { from: 'cat', to: 'fish', predicate: '食べる' },
  { from: 'cat', to: 'home', predicate: 'すむ' },
  { from: 'person', to: 'home', predicate: '住む' },
  { from: 'person', to: 'key', predicate: '持つ' },
  { from: 'key', to: 'chest', predicate: '開ける' },
];

export interface DungeonGate {
  readonly title: string;
  readonly choices: readonly string[];
  readonly answer: string;
  readonly fact: string;
}

export const dungeonPrompt: DungeonGate = {
  title: 'カギへ進む根拠になる文はどれ？',
  choices: ['ひと が 持つ カギ', 'ねこ が 食べる カギ', 'いえ が 開ける 宝箱'],
  answer: 'ひと が 持つ カギ',
  fact: '移動できる道は、グラフに書かれた文そのもの',
};

export interface DungeonState {
  readonly at: DungeonNode;
  readonly energy: number;
  readonly unlockedKey: boolean;
  readonly finished: boolean;
  readonly failed: boolean;
  readonly moves: number;
  readonly score: number;
  readonly visited: readonly DungeonNode[];
  readonly log: readonly string[];
  readonly lastTone: Tone;
}

export function startDungeon(): DungeonState {
  return { at: 'cat', energy: 7, unlockedKey: false, finished: false, failed: false, moves: 0, score: 0, visited: ['cat'], log: [], lastTone: 'none' };
}

export function dungeonNeighbors(at: DungeonNode): readonly DungeonNode[] {
  const forward = DUNGEON_EDGES.filter((edge) => edge.from === at).map((edge) => edge.to);
  const backward = DUNGEON_EDGES.filter((edge) => edge.to === at).map((edge) => edge.from);
  return [...forward, ...backward];
}

export function canMoveDungeon(state: DungeonState, target: DungeonNode): boolean {
  return dungeonActive(state) && dungeonLinked(state, target) && keyAllowed(state, target);
}

function dungeonLinked(state: DungeonState, target: DungeonNode): boolean {
  return dungeonNeighbors(state.at).includes(target);
}

function dungeonActive(state: DungeonState): boolean {
  return !state.finished && !state.failed && state.energy > 0;
}

function keyAllowed(state: DungeonState, target: DungeonNode): boolean {
  return target !== 'key' || state.unlockedKey;
}

export function moveDungeon(state: DungeonState, target: DungeonNode): DungeonState {
  return canMoveDungeon(state, target) ? movedDungeon(state, target) : state;
}

function movedDungeon(state: DungeonState, target: DungeonNode): DungeonState {
  const energy = state.energy - 1;
  const finished = target === 'chest';
  const fact = dungeonFact(state.at, target);
  return { ...state, at: target, energy, finished, failed: !finished && energy === 0, moves: state.moves + 1, score: state.score + (finished ? 500 + energy * 80 : 20), visited: state.visited.includes(target) ? state.visited : [...state.visited, target], log: [fact, ...state.log].slice(0, 5), lastTone: finished ? 'ok' : 'none' };
}

function dungeonFact(at: DungeonNode, target: DungeonNode): string {
  const edge = DUNGEON_EDGES.find((item) => (item.from === at && item.to === target) || (item.to === at && item.from === target));
  return edge ? `${DUNGEON_NODE_NAMES[edge.from]} → ${edge.predicate} → ${DUNGEON_NODE_NAMES[edge.to]}` : '';
}

export function answerDungeonGate(state: DungeonState, choice: string): DungeonState {
  return gateAnswerable(state) ? decideDungeonGate(state, choice) : state;
}

function gateAnswerable(state: DungeonState): boolean {
  return state.at === 'person' && !state.unlockedKey && !state.failed && !state.finished;
}

function decideDungeonGate(state: DungeonState, choice: string): DungeonState {
  return choice === dungeonPrompt.answer ? unlockDungeon(state) : missDungeon(state);
}

function unlockDungeon(state: DungeonState): DungeonState {
  return { ...state, unlockedKey: true, score: state.score + 150, lastTone: 'ok' };
}

function missDungeon(state: DungeonState): DungeonState {
  const energy = state.energy - 1;
  return { ...state, energy, failed: energy === 0, lastTone: 'ng' };
}
