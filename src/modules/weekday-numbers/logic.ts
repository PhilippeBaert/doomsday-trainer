export const DAYS = [
  { name: 'Sunday', mnemonic: 'Noneday' },
  { name: 'Monday', mnemonic: 'Oneday' },
  { name: 'Tuesday', mnemonic: 'Twosday' },
  { name: 'Wednesday', mnemonic: 'Threesday' },
  { name: 'Thursday', mnemonic: 'Foursday' },
  { name: 'Friday', mnemonic: 'Fiveday' },
  { name: 'Saturday', mnemonic: 'Sixaday' },
] as const

export type QuestionKind = 'num-to-day' | 'day-to-num'
export type Direction = QuestionKind | 'mixed'

export interface Question {
  kind: QuestionKind
  /** Day number, 0 (Sunday) to 6 (Saturday). */
  day: number
}

/** A random question for the direction, never identical to the previous one. */
export function nextQuestion(
  direction: Direction,
  prev?: Question | null,
  random: () => number = Math.random,
): Question {
  for (;;) {
    const kind: QuestionKind =
      direction === 'mixed' ? (random() < 0.5 ? 'num-to-day' : 'day-to-num') : direction
    const day = Math.floor(random() * 7)
    if (!prev || prev.kind !== kind || prev.day !== day) return { kind, day }
  }
}

export function promptText(q: Question) {
  return q.kind === 'num-to-day' ? String(q.day) : DAYS[q.day].name
}

export function answerText(q: Question) {
  return q.kind === 'num-to-day' ? DAYS[q.day].name : String(q.day)
}

/** Grades a typed number for a day → number question. */
export function checkAnswer(q: Question, answer: number) {
  return q.kind === 'day-to-num' && answer === q.day
}
