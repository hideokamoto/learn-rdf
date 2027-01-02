import {
  answerCollection,
  answerDungeonGate,
  answerRush,
  canMoveDungeon,
  collectionCardOf,
  COLLECTION_CARDS,
  COLLECTION_QUESTIONS,
  dungeonPrompt,
  moveDungeon,
  openCollectionPack,
  RUSH_QUESTIONS,
  rushPrompt,
  startCollection,
  startDungeon,
  startRush,
} from './gamify-session';

const atPerson = () => moveDungeon(moveDungeon(startDungeon(), 'home'), 'person');
const rushTwice = () => answerRush(answerRush(startRush(), RUSH_QUESTIONS[0].answer), RUSH_QUESTIONS[1].answer);
const openedPack = () => openCollectionPack(answerCollection(startCollection(), COLLECTION_QUESTIONS[0].answer));

it('ラッシュは正解するとコンボとスコアが増える', () => {
  const first = answerRush(startRush(), RUSH_QUESTIONS[0].answer);
  expect({ score: first.score, combo: first.combo, index: first.index }).toEqual({ score: 100, combo: 1, index: 1 });
});

it('ラッシュは連続正解でコンボボーナスが乗る', () => {
  const second = rushTwice();
  expect({ score: second.score, combo: second.combo, best: second.bestCombo }).toEqual({ score: 240, combo: 2, best: 2 });
});

it('ラッシュは外すとコンボが切れて次の題へ進む', () => {
  const wrong = answerRush(answerRush(startRush(), RUSH_QUESTIONS[0].answer), 'はずれ');
  expect({ combo: wrong.combo, index: wrong.index, misses: wrong.misses }).toEqual({ combo: 0, index: 2, misses: 1 });
});

it('ラッシュは最後の題を終えると結果状態になる', () => {
  const done = RUSH_QUESTIONS.reduce((state, question) => answerRush(state, question.answer), startRush());
  expect({ finished: done.finished, hits: done.hits }).toEqual({ finished: true, hits: RUSH_QUESTIONS.length });
});

it('ラッシュは結果状態では次の題を出さない', () => {
  const done = RUSH_QUESTIONS.reduce((state, question) => answerRush(state, question.answer), startRush());
  expect(rushPrompt(done)).toBeUndefined();
});

it('コレクションは正解するとかけらが増えて次へ進む', () => {
  const answered = answerCollection(startCollection(), COLLECTION_QUESTIONS[0].answer);
  expect({ shards: answered.shards, question: answered.question }).toEqual({ shards: 3, question: 1 });
});

it('コレクションは正解した問題の解説を残す', () => {
  expect(answerCollection(startCollection(), COLLECTION_QUESTIONS[0].answer).lastFact).toBe(COLLECTION_QUESTIONS[0].fact);
  expect(answerCollection(startCollection(), COLLECTION_QUESTIONS[0].answer).lastFact).not.toBe(COLLECTION_QUESTIONS[1].fact);
});

it('コレクションは1問正解でパックを開ける', () => {
  const opened = openedPack();
  expect({ shards: opened.shards, opened: opened.opened, collection: opened.collection }).toEqual({ shards: 0, opened: 1, collection: [COLLECTION_CARDS[0].id] });
});

it('コレクションは開けたカードを確認できる', () => {
  expect(collectionCardOf(openedPack())?.name).toBe(COLLECTION_CARDS[0].name);
});

it('コレクションは不正解では次へ進まず、かけらも増えない', () => {
  const wrong = answerCollection(startCollection(), 'はずれ');
  expect({ question: wrong.question, shards: wrong.shards, tone: wrong.lastTone }).toEqual({ question: 0, shards: 2, tone: 'ng' });
});

it('コレクションはかけらが足りなければパックを開けない', () => {
  const state = startCollection();
  expect(openCollectionPack(state)).toEqual(state);
});

it('コレクションは重複カードを経験値に変える', () => {
  const first = openCollectionPack({ ...startCollection(), shards: 3 });
  const second = openCollectionPack({ ...first, shards: 3, opened: COLLECTION_CARDS.length });
  expect({ duplicate: second.lastDuplicate, xp: second.xp, count: second.collection.length }).toEqual({ duplicate: true, xp: 80, count: 1 });
});

it('ダンジョンは隣り合う場所だけ選べる', () => {
  const start = startDungeon();
  expect(canMoveDungeon(start, 'home')).toBe(true);
  expect(canMoveDungeon(start, 'person')).toBe(false);
});

it('ダンジョンは進むと体力を使い、通った文が残る', () => {
  const moved = moveDungeon(startDungeon(), 'home');
  expect({ at: moved.at, energy: moved.energy, fact: moved.log[0] }).toEqual({ at: 'home', energy: 6, fact: 'ねこ → すむ → いえ' });
});

it('ダンジョンのカギは門の問題に正解するまで開かない', () => {
  expect(canMoveDungeon(atPerson(), 'key')).toBe(false);
});

it('ダンジョンの門は外すと体力だけ減る', () => {
  const wrong = answerDungeonGate(atPerson(), 'ねこがカギを食べた');
  expect({ unlocked: wrong.unlockedKey, energy: wrong.energy }).toEqual({ unlocked: false, energy: 4 });
});

it('ダンジョンの門は正解すると開く', () => {
  expect(answerDungeonGate(atPerson(), dungeonPrompt.answer).unlockedKey).toBe(true);
});

it('ダンジョンの門を開けるとカギへ進める', () => {
  expect(canMoveDungeon(answerDungeonGate(atPerson(), dungeonPrompt.answer), 'key')).toBe(true);
});

it('ダンジョンは宝箱へたどり着くと残り体力がスコアになる', () => {
  const chest = moveDungeon(moveDungeon(answerDungeonGate(atPerson(), dungeonPrompt.answer), 'key'), 'chest');
  expect({ finished: chest.finished, score: chest.score > 500 }).toEqual({ finished: true, score: true });
});

it('ダンジョンは体力が尽きると失敗になる', () => {
  const moved = moveDungeon({ ...startDungeon(), energy: 1 }, 'fish');
  expect({ failed: moved.failed, finished: moved.finished }).toEqual({ failed: true, finished: false });
});
