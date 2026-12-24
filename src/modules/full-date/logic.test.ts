import { describe, expect, it } from 'vitest'
import { explain, formatDate, nextDate, solve, weekdayOf } from './logic'

const real = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month, day)).getUTCDay()

describe('full date', () => {
  it('agrees with the real calendar for every day of many years', () => {
    const years = [
      1583, 1600, 1700, 1776, 1789, 1800, 1899, 1900, 1988, 2000, 2024, 2026, 2099, 2100, 2400,
      2999,
    ]
    for (const year of years) {
      for (
        let d = new Date(Date.UTC(year, 0, 1));
        d.getUTCFullYear() === year;
        d.setUTCDate(d.getUTCDate() + 1)
      ) {
        const q = { year, month: d.getUTCMonth(), day: d.getUTCDate() }
        expect(weekdayOf(q)).toBe(d.getUTCDay())
        const s = solve(q)
        expect(Math.abs(s.shift)).toBeLessThanOrEqual(6)
        // The dates the explanation leans on really are doomsdays.
        expect(real(year, q.month, s.nearest)).toBe(s.doomsday)
        expect(real(year, q.month, s.known)).toBe(s.doomsday)
      }
    }
  })

  it('reproduces the worked examples', () => {
    expect(explain({ year: 1789, month: 6, day: 14 })).toEqual({
      century: 'Century 1700 → Sunday (0)',
      year: 'Year 89 → offset 6',
      methodA: 'from 84: 5 + 1 = 6',
      methodB: '84 gives 0: 0 + 5 + 1 = 6',
      doomsday: '0 + 6 = 6 = Saturday → doomsday 1789',
      date: '11/7 is a doomsday → Saturday, +3 days → 14/7 is Tuesday (2)',
    })
    expect(explain({ year: 2026, month: 9, day: 30 }).date).toBe(
      '31/10 is a doomsday → Saturday, −1 day → 30/10 is Friday (5)',
    )
    const july4 = explain({ year: 1776, month: 6, day: 4 })
    expect(july4.methodA).toBe('from 56: 20 + 5 = 25 → 4')
    expect(july4.methodB).toBe('72 gives 6: 6 + 4 + 1 = 11 → 4')
    expect(july4.date).toBe('4/7 is a doomsday → Thursday (4)')
    expect(explain({ year: 1988, month: 0, day: 1 }).doomsday).toBe(
      '3 + 5 = 8 → 1 = Monday → doomsday 1988',
    )
  })

  it('handles leap-year January and dates far from the memorised doomsday', () => {
    expect(explain({ year: 2024, month: 0, day: 20 }).date).toBe(
      '4/1 is a doomsday (leap year), so 18/1 is too → Thursday, +2 days → 20/1 is Saturday (6)',
    )
    expect(explain({ year: 2023, month: 10, day: 1 }).date).toBe(
      '7/11 is a doomsday → Tuesday, −6 days (same as +1) → 1/11 is Wednesday (3)',
    )
    expect(explain({ year: 2024, month: 0, day: 31 }).date).toBe(
      '4/1 is a doomsday (leap year), so 25/1 is too → Thursday, +6 days (same as −1) → 31/1 is Wednesday (3)',
    )
    expect(explain({ year: 2023, month: 2, day: 1 }).date).toBe(
      '14/3 is a doomsday, so 0/3 is too → Tuesday, +1 day → 1/3 is Wednesday (3)',
    )
  })

  it('deals valid dates inside the range', () => {
    for (let i = 0; i < 2000; i++) {
      const q = nextDate(1700, 2099)
      expect(q.year).toBeGreaterThanOrEqual(1700)
      expect(q.year).toBeLessThanOrEqual(2099)
      const d = new Date(Date.UTC(q.year, q.month, q.day))
      expect(d.getUTCMonth()).toBe(q.month)
      expect(d.getUTCDate()).toBe(q.day)
    }
    expect(nextDate(2024, 2024, () => 0.9999)).toEqual({ year: 2024, month: 11, day: 31 })
    expect(formatDate({ year: 1789, month: 6, day: 14 })).toBe('14 July 1789')
  })
})
