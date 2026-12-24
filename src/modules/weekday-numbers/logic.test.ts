import { describe, expect, it } from 'vitest'
import { DAYS, answerText, checkAnswer, nextQuestion, promptText, type Question } from './logic'

describe('weekday numbers', () => {
  it('maps 0-6 to Sunday-Saturday', () => {
    expect(DAYS.map((d) => d.name)).toEqual([
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ])
  })

  it('shows the number and expects the day, and the reverse', () => {
    expect(promptText({ kind: 'num-to-day', day: 3 })).toBe('3')
    expect(answerText({ kind: 'num-to-day', day: 3 })).toBe('Wednesday')
    expect(promptText({ kind: 'day-to-num', day: 6 })).toBe('Saturday')
    expect(answerText({ kind: 'day-to-num', day: 6 })).toBe('6')
  })

  it('grades typed answers', () => {
    const q: Question = { kind: 'day-to-num', day: 4 }
    expect(checkAnswer(q, 4)).toBe(true)
    expect(checkAnswer(q, 3)).toBe(false)
  })

  it('respects the direction setting', () => {
    for (let i = 0; i < 200; i++) {
      expect(nextQuestion('num-to-day').kind).toBe('num-to-day')
      expect(nextQuestion('day-to-num').kind).toBe('day-to-num')
    }
    const kinds = new Set(Array.from({ length: 200 }, () => nextQuestion('mixed').kind))
    expect(kinds.size).toBe(2)
  })

  it('covers all seven days and never repeats a question back to back', () => {
    const seen = new Set<number>()
    let prev: Question | null = null
    for (let i = 0; i < 1000; i++) {
      const q = nextQuestion('mixed', prev)
      expect(q.day).toBeGreaterThanOrEqual(0)
      expect(q.day).toBeLessThanOrEqual(6)
      if (prev) expect(q.kind === prev.kind && q.day === prev.day).toBe(false)
      seen.add(q.day)
      prev = q
    }
    expect(seen.size).toBe(7)
  })
})
