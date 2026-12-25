import { FeedbackMessage } from '../../../shared/quiz/feedback';
import { Choice, LessonAction, LessonItem } from '../content/lesson-item';
import { Picked, Q3State, Verdict } from '../lesson-session';

type Reply = FeedbackMessage | null;

/** 1問目の返事。正誤どちらでも、この直後に正解と困りごとを全部出す */
export function q1Text(item: LessonItem, pick: Picked): Reply {
  return pick === null ? null : askedText(item, pick);
}

function askedText(item: LessonItem, pick: number): FeedbackMessage {
  const { why } = item.q1Options[pick];
  return pick === item.q1Correct
    ? ok(`正解です。${why} 困りごとの中身をこのまま続けます。`)
    : ng(`それは違います。${why} 正解と困りごとをすぐ下に出します。`);
}

/** 2問目の返事。外したときだけ、別の操作も試せると添える */
export function actionText(item: LessonItem, pick: Picked): Reply {
  return pick === null ? null : actedText(item.actions[pick], pick === item.actionCorrect);
}

function actedText(action: LessonAction, right: boolean): FeedbackMessage {
  return right ? ok(action.feedback) : ng(`${action.feedback} 別の操作も試せます。`);
}

/** 3問目の返事。決着のしかたで言い方が変わる */
export function q3Text(item: LessonItem, q3: Q3State): Reply {
  const { verdict } = q3;
  return REPLY[verdict](item, q3);
}

function missedText(item: LessonItem, q3: Q3State): Reply {
  const last = q3.wrong[q3.wrong.length - 1];
  return q3.wrong.length === 0 ? null : wrongText(item.q3Options[last]);
}

function wrongText(option: Choice): FeedbackMessage {
  return ng(`それは違います。${option.why} 上の要点と見比べて、残りの選択肢から選び直せます。`);
}

function solvedText(item: LessonItem): FeedbackMessage {
  return ok(`正解です。${item.q3Options[item.q3Correct].why}`);
}

function shownText(item: LessonItem): FeedbackMessage {
  const option = item.q3Options[item.q3Correct];
  return ok(`答えは「${option.text}」です。${option.why}`);
}

const REPLY: Readonly<Record<Verdict, (item: LessonItem, q3: Q3State) => Reply>> = {
  open: missedText,
  solved: solvedText,
  shown: shownText,
};

function ok(line: string): FeedbackMessage {
  return { tone: 'ok', lines: [line] };
}

function ng(line: string): FeedbackMessage {
  return { tone: 'ng', lines: [line] };
}
