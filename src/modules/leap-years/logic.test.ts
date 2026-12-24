import { describe, expect, it } from 'vitest'
import { isLeapYear, leapReason, nextLeapQuestion } from './logic'

describe('leap years', () => {
  it('follows the Gregorian rule', () => {
    for (const y of [1600, 2000, 2400, 1996, 2024, 2028]) expect(isLeapYear(y)).toBe(true)
    for (const y of [1700, 1800, 1900, 2100, 2023, 2026, 1999]) expect(isLeapYear(y)).toBe(false)
  })

  it('agrees with the real calendar', () => {
    for (let y = 1600; y <= 2400; y++) {
      expect(isLeapYear(y)).toBe(new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1)
    }
  })

  it('explains the answer', () => {
    expect(leapReason(2000)).toBe('Divisible by 400')
    expect(leapReason(1900)).toBe('Divisible by 100 but not by 400')
    expect(leapReason(2024)).toBe('Divisible by 4')
    expect(leapReason(2023)).toBe('Not divisible by 4')
  })

  it('stays in range, avoids repeats, and mixes leap, non-leap and century years', () => {
    let prev: number | null = null
    let leap = 0
    let century = 0
    const n = 4000
    for (let i = 0; i < n; i++) {
      const y = nextLeapQuestion(1700, 2099, prev)
      expect(y).toBeGreaterThanOrEqual(1700)
      expect(y).toBeLessThanOrEqual(2099)
      expect(y).not.toBe(prev)
      if (isLeapYear(y)) leap++
      if (y % 100 === 0) century++
      prev = y
    }
    expect(leap / n).toBeGreaterThan(0.35)
    expect(leap / n).toBeLessThan(0.6)
    expect(century / n).toBeGreaterThan(0.12)
  })

  it('copes with tiny ranges', () => {
    expect(nextLeapQuestion(2023, 2023, 2023)).toBe(2023)
    expect(nextLeapQuestion(2024, 2024, 2024)).toBe(2024)
    for (let i = 0; i < 50; i++) expect([2021, 2022, 2023]).toContain(nextLeapQuestion(2021, 2023))
  })
})
