import { describe, expect, it } from 'vitest'
import { MONTHS, allDoomsdays, nextMonth } from './logic'

describe('doomsdays per month', () => {
  it('lists all doomsdays as in the table', () => {
    const table = [
      [3, 10, 17, 24, 31],
      [7, 14, 21, 28],
      [7, 14, 21, 28],
      [4, 11, 18, 25],
      [2, 9, 16, 23, 30],
      [6, 13, 20, 27],
      [4, 11, 18, 25],
      [1, 8, 15, 22, 29],
      [5, 12, 19, 26],
      [3, 10, 17, 24, 31],
      [7, 14, 21, 28],
      [5, 12, 19, 26],
    ]
    table.forEach((days, m) => expect(allDoomsdays(m)).toEqual(days))
    expect(allDoomsdays(0, true)).toEqual([4, 11, 18, 25])
    expect(allDoomsdays(1, true)).toEqual([1, 8, 15, 22, 29])
    expect(allDoomsdays(5, true)).toEqual(allDoomsdays(5))
  })

  it('agrees with the real calendar: every doomsday in a year is the same weekday', () => {
    for (const [year, leap] of [
      [2023, false],
      [2024, true],
      [1900, false],
      [2000, true],
    ] as const) {
      const weekdays = new Set<number>()
      MONTHS.forEach((month, m) => {
        // Day 0 of a month is the last day of the one before, which Date handles as written.
        const memorised = (leap && month.leapMain) || month.main
        for (const d of [...memorised, ...allDoomsdays(m, leap)]) {
          weekdays.add(new Date(Date.UTC(year, m, d)).getUTCDay())
        }
      })
      expect(weekdays.size).toBe(1)
    }
  })

  it('deals all twelve months without back-to-back repeats', () => {
    const seen = new Set<number>()
    let prev: number | null = null
    for (let i = 0; i < 500; i++) {
      const m = nextMonth(prev)
      expect(m).not.toBe(prev)
      seen.add(m)
      prev = m
    }
    expect(seen.size).toBe(12)
  })
})
