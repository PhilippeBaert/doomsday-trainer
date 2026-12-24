import { describe, expect, it } from 'vitest'
import { centuryAnchor } from '../century-anchors/logic'
import { nextYear, twelvesWorking, twoDigits, yearOffset, zeroYearWorking } from './logic'

describe('year offset', () => {
  it('is zero for the zero years', () => {
    for (const yy of [0, 28, 56, 84]) expect(yearOffset(yy)).toBe(0)
  })

  it('matches the multiples-of-12 table', () => {
    const table = [0, 1, 2, 3, 4, 5, 6, 0, 1]
    table.forEach((offset, i) => expect(yearOffset(12 * i)).toBe(offset))
  })

  it('gives the same result by both methods for every year', () => {
    for (let yy = 0; yy < 100; yy++) {
      expect(zeroYearWorking(yy).offset).toBe(yearOffset(yy))
      expect(twelvesWorking(yy).offset).toBe(yearOffset(yy))
    }
  })

  it('agrees with the real calendar: anchor + offset is the weekday of 4 April', () => {
    for (const century of [1900, 2000]) {
      for (let yy = 0; yy < 100; yy++) {
        const doomsday = new Date(Date.UTC(century + yy, 3, 4)).getUTCDay()
        expect((centuryAnchor(century) + yearOffset(yy)) % 7).toBe(doomsday)
      }
    }
  })

  it('shows the working for 67 as in the info panel', () => {
    expect(zeroYearWorking(67)).toEqual({ zeroYear: 56, past: 11, leaps: 2, sum: 13, offset: 6 })
    expect(twelvesWorking(67)).toEqual({
      block: 60,
      blockOffset: 5,
      left: 7,
      leaps: 1,
      sum: 13,
      offset: 6,
    })
    expect(twelvesWorking(96).blockOffset).toBe(1)
  })

  it('deals years 00-99 without back-to-back repeats', () => {
    let prev: number | null = null
    for (let i = 0; i < 1000; i++) {
      const yy = nextYear(prev)
      expect(yy).toBeGreaterThanOrEqual(0)
      expect(yy).toBeLessThanOrEqual(99)
      expect(yy).not.toBe(prev)
      prev = yy
    }
    expect(twoDigits(5)).toBe('05')
  })
})
