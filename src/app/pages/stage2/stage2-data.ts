import { CheckedItem } from '../../shared/quiz/check-list';
import {
  addition,
  answer,
  big,
  Block,
  bold,
  cat,
  derive,
  lacking,
  line,
  mark,
  merged,
  note,
  panel,
  panels,
  person,
  place,
  say,
  snap,
  Spot,
  thing,
  trail,
  triple,
  unnamed,
  value,
} from './stage2-text';

/** one は1つ選ぶ、many は当てはまるものを全部選ぶ */
export type PredictKind = 'one' | 'many';

export interface Predict {
  readonly kind: PredictKind;
  readonly lead?: string;
  readonly choices: readonly string[];
  /** 正解。one では正しい選択肢の文、many では選ぶべき言葉 */
  readonly answer: readonly string[];
}

/** ボタンを1つ押すと、下に続きが出る */
export interface RevealStep {
  readonly button: string;
  readonly shows: readonly Block[];
}

/** 言葉を順に押して、文や道を作る */
export interface WordOrder {
  readonly words: readonly Word[];
  /** 押すべき順番 */
  readonly answer: readonly string[];
  /** 最初から置いてある点 */
  readonly start: readonly Spot[];
  /** まだ1つも置いていないときの文 */
  readonly empty?: string;
  /** 順番が違うときの案内 */
  readonly hint: string;
}

export interface Word {
  readonly label: string;
  readonly value: string;
}

/** 動かす段階。steps か order のどちらか1つを持つ */
export interface Act {
  readonly title: string;
  readonly lead?: string;
  readonly steps?: readonly RevealStep[];
  readonly order?: WordOrder;
}

export interface Ask {
  readonly label: string;
  readonly text: string;
}

export interface Concept {
  readonly term: string;
  readonly notes: readonly string[];
}

export interface Question {
  readonly step: string;
  readonly title: string;
  readonly intro: readonly Block[];
  readonly ask?: Ask;
  readonly predict: Predict;
  readonly act: Act;
  readonly result: readonly Block[];
  readonly concept: Concept;
  readonly next: string;
}

export const PREDICT_TITLE = '予想を固定する';
export const LOCK_LABEL = 'この予想で固定する';
export const LOCKED_LABEL = '予想を固定しました';

export const VERDICT = {
  hit: '予想的中。ただし、大事なのは当たったことより、なぜそうなるかです。',
  miss: '予想は外れました。ここが今回のポイントです。',
} as const;

/** 進み具合の6つの名前 */
export const TRAIL: readonly string[] = [
  '合体',
  '書いてない',
  '逆引き',
  '新語',
  '行き止まり',
  '答え誕生',
];

export const QUESTIONS: readonly Question[] = [
  {
    step: 'STEP 1',
    title: '別々に作った、2つの図',
    intro: [
      say(
        'AさんとBさんが、相談もせずに別々にデータを作りました。どちらか片方だけでは答えられない質問があります。',
      ),
      panels([
        {
          heading: 'Aさんのデータ',
          rows: [
            triple(cat('ミケ'), '飼い主', person('田中')),
            triple(cat('ミケ'), '種類', thing('猫')),
          ],
        },
        {
          heading: 'Bさんのデータ',
          rows: [
            triple(person('田中'), '住む', place('尼崎')),
            triple(place('尼崎'), '県', place('兵庫')),
          ],
        },
      ]),
      note('両方の図に出てくる「田中」は、同じ名札（IRI）が付いた、同じ田中さんです。'),
    ],
    ask: { label: '質問', text: 'ミケの飼い主は、どの県に住む？' },
    predict: {
      kind: 'one',
      lead: '2つの図をそのまま重ねたら、この質問に答えられるでしょうか。',
      choices: [
        '答えられない。作った人が違うデータを混ぜても意味がない',
        'そのまま重ねるだけで答えられる',
        '「田中」が2回出てきて、重複で壊れる',
      ],
      answer: ['そのまま重ねるだけで答えられる'],
    },
    act: {
      title: '実際に重ねてみる',
      steps: [
        {
          button: '2つの図を重ねる',
          shows: [
            merged(
              [
                triple(cat('ミケ'), '飼い主', snap(person('田中'))),
                triple(cat('ミケ'), '種類', thing('猫')),
                triple(snap(person('田中')), '住む', place('尼崎')),
                triple(place('尼崎'), '県', place('兵庫')),
              ],
              '重ねたあとの図',
            ),
            note(
              '同じ名札の「田中」どうしが、',
              bold('1つの点に重なりました'),
              '。形をそろえる作業はしていません。',
            ),
          ],
        },
        { button: '質問を実行する', shows: [] },
      ],
    },
    result: [
      trail(
        [cat('ミケ'), person('田中'), place('尼崎'), place('兵庫')],
        ['—飼い主→', '—住む→', '—県→'],
      ),
      answer(
        line(
          '答えは ',
          big('兵庫'),
          '。AさんもBさんも、この答えを書いていません。重ねた瞬間に生まれました。',
        ),
      ),
    ],
    concept: {
      term: 'グラフマージ（合体）',
      notes: [
        '同じIRIを指す点は、重ねるだけで1つになります。別々に作ったデータでも、名札さえそろえば合体し、どちらにもなかった答えが出ます。',
        '表（スプレッドシートやデータベース）なら、列の形をそろえる作業が先に要ります。RDFの文は形が全部同じなので、その作業がありません。',
      ],
    },
    next: '次の問題へ',
  },
  {
    step: 'STEP 2',
    title: '書かれていない、は「違う」ではない',
    intro: [
      say(
        '4匹の動物がいます。分かっているのはこの文だけです。犬と猫は別の種類、という決まりはあるものとします。',
      ),
      panel([
        triple(cat('ミケ'), '種類', thing('猫')),
        triple(cat('ポチ'), '種類', thing('犬')),
        triple(cat('タマ'), '種類', thing('猫')),
        lacking(unnamed('ハナ'), '（種類は書かれていない）'),
      ]),
    ],
    ask: { label: '質問', text: '「猫ではないもの」は、どれ？' },
    predict: {
      kind: 'many',
      lead: '猫ではないと思うものを全部選んでください。',
      choices: ['ミケ', 'ポチ', 'タマ', 'ハナ'],
      answer: ['ポチ'],
    },
    act: {
      title: '実際に聞いてみる',
      steps: [{ button: '「猫ではないもの」を探す質問を実行する', shows: [] }],
    },
    result: [
      answer(line('返ってきたのは ', big('ポチだけ'), ' です。')),
      say(
        'ハナは入りません。ハナが猫でないとは、',
        mark('どこにも書かれていない'),
        'からです。種類が書かれていないハナについて言えるのは「分からない」だけです。',
      ),
    ],
    concept: {
      term: '開世界仮説（オープン・ワールド）',
      notes: [
        'RDFは「書かれていないことは、まだ知らないだけかもしれない」と考えます。だから「ないこと」は「違うこと」の証拠になりません。',
        '名簿のような閉じた表では「載っていない＝いない」が成り立ちます。世界中の人が少しずつ書き足すデータでは、その前提が使えないのです。',
      ],
    },
    next: '次の問題へ',
  },
  {
    step: 'STEP 3',
    title: '集めた目的と、違う質問',
    intro: [
      say('このデータは「', mark('本の作者を調べるため'), '」に集めたものです。'),
      panel([
        triple(thing('『海の本』'), '作者', person('田中')),
        triple(person('田中'), '生まれた町', place('尼崎')),
        triple(place('尼崎'), '属する', place('兵庫')),
        triple(thing('『山の本』'), '作者', person('佐藤')),
        triple(person('佐藤'), '生まれた町', place('京都市')),
        triple(place('京都市'), '属する', place('京都府')),
      ]),
    ],
    ask: { label: '想定外の質問', text: '兵庫で生まれた作者の本は、どれ？' },
    predict: {
      kind: 'one',
      choices: [
        '答えられない。その質問のために集めたデータではない',
        'このデータのままで答えられる',
      ],
      answer: ['このデータのままで答えられる'],
    },
    act: {
      title: '兵庫から、矢印を逆にたどる',
      lead: '文の矢印は「本 → 作者 → 町 → 県」の向きに書かれています。質問は逆向きです。兵庫から出発して、つながっているものを順にタップしてください。',
      order: {
        words: [
          { label: '佐藤', value: '佐藤' },
          { label: '『海の本』', value: '『海の本』' },
          { label: '尼崎', value: '尼崎' },
          { label: '京都市', value: '京都市' },
          { label: '田中', value: '田中' },
          { label: '『山の本』', value: '『山の本』' },
        ],
        answer: ['尼崎', '田中', '『海の本』'],
        start: [place('兵庫')],
        hint: 'そこへは、兵庫側からまだつながっていません。いまいる場所から矢印1本で届くものを選んでください。',
      },
    },
    result: [
      answer(
        line(
          '答えは ',
          big('『海の本』'),
          '。兵庫 ← 尼崎 ← 田中 ← 『海の本』と、矢印を全部逆向きにたどりました。',
        ),
      ),
    ],
    concept: {
      term: 'リンクを逆にたどる（グラフ探索）',
      notes: [
        '矢印の向きは「書くときの向き」で、読むときは逆にもたどれます。つながりさえあれば、集めたときに想定していなかった質問にも答えられます。',
        'これが、データを公開すると他人が思いもよらない使い方をしてくれる理由です。質問を先に決めて集める表との、一番大きな違いです。',
      ],
    },
    next: '次の問題へ',
  },
  {
    step: 'STEP 4',
    title: '新しい言葉を、勝手に足す',
    intro: [
      say(
        'ミケについて分かっているのはこの3文です。ここに「',
        mark('ミケは昼寝が好き'),
        '」を足したくなりました。「好き」は、今まで一度も使っていない新しい言葉です。',
      ),
      panel([
        triple(cat('ミケ'), '種類', thing('猫')),
        triple(cat('ミケ'), '住む', place('尼崎')),
        triple(cat('ミケ'), '年齢', value('3')),
      ]),
    ],
    predict: {
      kind: 'one',
      lead: '新しい言葉「好き」を使う文を足すには、何が必要でしょうか。',
      choices: [
        'まず全員分の「好き」欄を作らないと足せない',
        '文を1つ足すだけでよい',
        '管理者に言葉の登録を頼む必要がある',
      ],
      answer: ['文を1つ足すだけでよい'],
    },
    act: {
      title: '文を組み立てて足す',
      lead: '「ミケは昼寝が好き」になるよう、3つを順にタップしてください。',
      order: {
        words: [
          { label: '昼寝', value: '昼寝' },
          { label: '住む', value: '住む' },
          { label: 'ミケ', value: 'ミケ' },
          { label: '猫', value: '猫' },
          { label: '好き（新しい言葉）', value: '好き' },
        ],
        answer: ['ミケ', '好き', '昼寝'],
        start: [],
        empty: '（まだ空です）',
        hint: 'その順番では文になりません。「誰が・どうする・何を」の順です。',
      },
    },
    result: [
      merged([
        triple(cat('ミケ'), '種類', thing('猫')),
        triple(cat('ミケ'), '住む', place('尼崎')),
        triple(cat('ミケ'), '年齢', value('3')),
        addition(triple(cat('ミケ'), '好き', thing('昼寝'))),
      ]),
      answer(
        line('前からの質問「ミケの種類は？」→ ', big('猫'), '（変わらない）'),
        line('新しい質問「ミケの好きなものは？」→ ', big('昼寝'), '（すぐ答えられる）'),
      ),
    ],
    concept: {
      term: '述語も自由に作れる（スキーマレス）',
      notes: [
        '関係を表す言葉（述語）も、その場で作って文を1つ足すだけです。他の誰にも空欄は増えず、前の質問も壊れません。',
        '項目を先に決める表では、新しい項目は全員分に影響します。RDFでは「言いたいことだけを、言いたいときに」足せます。',
      ],
    },
    next: '次の問題へ',
  },
  {
    step: 'STEP 5',
    title: '文字は、行き止まり',
    intro: [
      say(
        '3人が住む場所を書きました。ただし書き方が違います。点線の四角は、ただの',
        mark('文字'),
        'です。丸い点は名札（IRI）の付いたものです。',
      ),
      panel([
        triple(person('田中'), '住む', value('"尼崎"')),
        triple(person('佐藤'), '住む', value('"尼崎市"')),
        triple(person('鈴木'), '住む', place('尼崎')),
        triple(place('尼崎'), '県', place('兵庫')),
      ]),
    ],
    ask: { label: '質問', text: '兵庫に住む人は、誰？' },
    predict: {
      kind: 'many',
      lead: '質問の答えに出てくると思う人を全部選んでください。人間が読めば3人とも尼崎です。',
      choices: ['田中', '佐藤', '鈴木'],
      answer: ['鈴木'],
    },
    act: {
      title: '実際に聞いてみる',
      steps: [
        {
          button: '「兵庫に住む人」を探す質問を実行する',
          shows: [
            answer(line('返ってきたのは ', big('鈴木だけ'), ' です。')),
            say(
              '田中と佐藤の "尼崎" はただの文字で、',
              mark('そこから先へ矢印が出ていません'),
              '。「その場所の県は？」と聞きたくても、文字には何もくっつけられないのです。しかも "尼崎" と "尼崎市" で表記もずれています。',
            ),
            note('では、直してみましょう。2つの文字が指しているのは、どちらも同じ尼崎です。'),
          ],
        },
        {
          button: '文字を、名札の付いた点に変える',
          shows: [
            merged([
              triple(person('田中'), '住む', snap(place('尼崎'))),
              triple(person('佐藤'), '住む', snap(place('尼崎'))),
              triple(person('鈴木'), '住む', place('尼崎')),
              triple(place('尼崎'), '県', place('兵庫')),
            ]),
            note('表記ゆれも消えて、3人とも', bold('同じ1つの点'), 'につながりました。'),
          ],
        },
        { button: 'もう一度、質問を実行する', shows: [] },
      ],
    },
    result: [answer(line('今度は ', big('田中・佐藤・鈴木の3人全員'), ' が返ってきました。'))],
    concept: {
      term: 'リテラルは行き止まり、ノード化でつながる',
      notes: [
        '文字（リテラル）は文の終わりで、その先に情報を足せません。同じものを点（IRI）にすると、県などの情報がくっつき、表記ゆれも1つにまとまります。',
        '「どこまでを点にして、どこを文字のままにするか」が、RDFの設計で一番効く判断です。年齢の「3」は値（リテラル）のままで十分、場所は点にした方が得、という具合です。',
      ],
    },
    next: '最後の問題へ',
  },
  {
    step: 'STEP 6 ・ 最終問題',
    title: '誰も書いていない答え',
    intro: [
      say(
        'またAさんとBさんのデータです。使える規則は1つだけ。「',
        mark('Xの種類がAで、AがBの一種なら、Xの種類はBでもある'),
        '」。',
      ),
      panels([
        { heading: 'Aさんのデータ', rows: [triple(cat('ミケ'), '種類', thing('シャム'))] },
        {
          heading: 'Bさんのデータ',
          rows: [
            triple(thing('シャム'), 'は一種', thing('猫')),
            triple(thing('猫'), 'は一種', thing('動物')),
          ],
        },
      ]),
    ],
    ask: { label: '質問', text: '動物は、どれ？　ミケは答えに出てくる？' },
    predict: {
      kind: 'one',
      choices: ['出てこない。「ミケは動物」とは、どこにも書かれていない', '出てくる'],
      answer: ['出てくる'],
    },
    act: {
      title: '重ねて、質問する',
      steps: [{ button: '2つの図を重ねて「動物はどれ？」を実行する', shows: [] }],
    },
    result: [
      derive(
        line('1. ミケはシャム（Aさんが書いた）'),
        line('2. シャムは猫の一種（Bさんが書いた）→ 規則により ', bold('ミケは猫')),
        line('3. 猫は動物の一種（Bさんが書いた）→ 規則により ', bold('ミケは動物')),
      ),
      answer(
        line('答えに ', big('ミケ'), ' が出ました。「ミケは動物」と書いた人は、誰もいません。'),
      ),
    ],
    concept: {
      term: '推論 × マージ',
      notes: [
        '合体と推論が重なると、結論はデータの中に保存されていなくても、質問のたびに導けます。2人のデータと1つの規則から、誰も書いていない答えが生まれました。',
        '裏を返すと、新しい文を1つ足すだけで、遠く離れた質問の答えが変わることもあります。それがRDFの強さであり、扱うときに注意が要る点でもあります。',
      ],
    },
    next: '結果を見る',
  },
];

export const FINISH = {
  step: 'CLEAR',
  title: 'ステージ2、クリア',
  again: 'もう一度やる',
};

const FEW = 'たくさん外れたのは、表や名簿の常識で考えていた証拠です。その違いこそがRDFの正体です。';
const SOME = '外れた予想の数だけ、「表の常識」と「グラフの常識」の違いが見えたはずです。';
const ALL = '全問的中。RDFの考え方が、直感と一致し始めています。';

/** 的中の数（0〜6）で引く、終わりのひとこと */
export const FINAL_MESSAGES: readonly string[] = [FEW, FEW, FEW, SOME, SOME, SOME, ALL];

export const LEARNED: readonly CheckedItem[] = [
  {
    name: 'グラフマージ',
    detail: '別々に作ったデータも、名札がそろえば重ねるだけで合体する',
  },
  { name: '開世界仮説', detail: '書かれていないことは「違う」ではなく「分からない」' },
  { name: 'リンクを逆にたどる', detail: '想定していなかった質問にも、つながりがあれば答えられる' },
  { name: '述語も自由に作れる', detail: '新しい関係は、文を1つ足すだけで増やせる' },
  { name: 'リテラルは行き止まり', detail: '点にすると情報がくっつき、表記ゆれもまとまる' },
  { name: '推論 × マージ', detail: '誰も書いていない答えが、質問のたびに導ける' },
];
