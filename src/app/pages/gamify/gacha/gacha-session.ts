export type GachaRarity = 'N' | 'R' | 'SR';

export interface GachaCard {
  readonly id: string;
  readonly name: string;
  readonly rarity: GachaRarity;
  readonly set: string;
  readonly text: string;
}

export const GACHA_CARDS: readonly GachaCard[] = [
  { id: 'subject', name: '主語', rarity: 'N', set: 'triple', text: '文の出発点。何について話すかを指す。' },
  { id: 'predicate', name: '述語', rarity: 'N', set: 'triple', text: '関係の名前。矢印に刻まれる言葉。' },
  { id: 'object', name: '目的語', rarity: 'N', set: 'triple', text: '関係の行き先。ものでも値でもよい。' },
  { id: 'node', name: 'ノード', rarity: 'N', set: 'graph', text: 'グラフの点。もの・ひと・値が置かれる。' },
  { id: 'edge', name: 'エッジ', rarity: 'N', set: 'graph', text: '点と点を結ぶ線。述語がラベルになる。' },
  { id: 'literal', name: 'リテラル', rarity: 'N', set: 'value', text: '数・文字・日付などの値。そこから先へは進めない。' },
  { id: 'iri', name: 'IRI', rarity: 'R', set: 'graph', text: '世界中で重ならない名札。同じIRIなら同じもの。' },
  { id: 'datatype', name: 'データ型', rarity: 'R', set: 'value', text: '値の種類。数なのか日付なのかを決める。' },
  { id: 'langtag', name: '言語タグ', rarity: 'R', set: 'value', text: '文字列の言語。日本語と英語を分ける印。' },
  { id: 'subclass', name: 'サブクラス', rarity: 'R', set: 'logic', text: 'ねこは動物、のような入れ子の関係。' },
  { id: 'transitive', name: '推移性', rarity: 'SR', set: 'logic', text: 'A→B→CならA→C。連鎖する関係の性質。' },
  { id: 'inference', name: '推論', rarity: 'SR', set: 'logic', text: 'ルールとグラフから、書いていない答えを導く力。' },
];

export const GACHA_SETS: Readonly<Record<string, readonly string[]>> = {
  triple: ['subject', 'predicate', 'object'],
  graph: ['node', 'edge', 'iri'],
  value: ['literal', 'datatype', 'langtag'],
  logic: ['subclass', 'transitive', 'inference'],
};

export const GACHA_SET_NAMES: Readonly<Record<string, string>> = {
  triple: 'トリプル',
  graph: 'グラフ',
  value: '値',
  logic: '推論',
};

export interface GachaState {
  readonly tickets: number;
  readonly xp: number;
  readonly totalXp: number;
  readonly pulls: number;
  readonly collection: readonly string[];
  readonly claimedSets: readonly string[];
  readonly lastCard: string | null;
  readonly lastDuplicate: boolean;
}

export function startGacha(): GachaState {
  return { tickets: 7, xp: 0, totalXp: 0, pulls: 0, collection: [], claimedSets: [], lastCard: null, lastDuplicate: false };
}

export function pullGacha(state: GachaState, rarityRoll: number, cardRoll: number): GachaState {
  return canPullGacha(state) ? applyGachaPull(state, gachaCardFor(rarityRoll, cardRoll, pityPull(state))) : state;
}

function canPullGacha(state: GachaState): boolean {
  return state.tickets > 0;
}

function pityPull(state: GachaState): boolean {
  return (state.pulls + 1) % 5 === 0;
}

export function buyGachaTicket(state: GachaState): GachaState {
  return state.xp >= 100 ? { ...state, xp: state.xp - 100, tickets: state.tickets + 1 } : state;
}

export function rechargeGachaTicket(state: GachaState): GachaState {
  return state.tickets < 3 ? { ...state, tickets: state.tickets + 1 } : state;
}

export function gachaLevel(state: GachaState): number {
  return 1 + Math.floor(state.totalXp / 150);
}

export function gachaCardOf(state: GachaState): GachaCard | undefined {
  return GACHA_CARDS.find((card) => card.id === state.lastCard);
}

export function completedGachaSets(state: GachaState): readonly string[] {
  return Object.keys(GACHA_SETS).filter((set) => setCompleted(state.collection, set));
}

export function setCompleted(collection: readonly string[], set: string): boolean {
  return GACHA_SETS[set].every((id) => collection.includes(id));
}

function applyGachaPull(state: GachaState, card: GachaCard): GachaState {
  const duplicate = state.collection.includes(card.id);
  const collection = duplicate ? state.collection : [...state.collection, card.id];
  const freshSets = newCompletedSets(collection, state.claimedSets);
  const gain = (duplicate ? 50 : 25) + freshSets.length * 120;
  return { tickets: state.tickets - 1, xp: state.xp + gain, totalXp: state.totalXp + gain, pulls: state.pulls + 1, collection, claimedSets: [...state.claimedSets, ...freshSets], lastCard: card.id, lastDuplicate: duplicate };
}

function newCompletedSets(collection: readonly string[], claimed: readonly string[]): readonly string[] {
  return Object.keys(GACHA_SETS).filter((set) => setCompleted(collection, set) && !claimed.includes(set));
}

function gachaCardFor(rarityRoll: number, cardRoll: number, pity: boolean): GachaCard {
  const rarity = pity ? 'SR' : rarityFor(rarityRoll);
  const pool = GACHA_CARDS.filter((card) => card.rarity === rarity);
  return pool[Math.floor(cardRoll * pool.length) % pool.length];
}

function rarityFor(roll: number): GachaRarity {
  return roll < 0.62 ? 'N' : rareFor(roll);
}

function rareFor(roll: number): GachaRarity {
  return roll < 0.9 ? 'R' : 'SR';
}
