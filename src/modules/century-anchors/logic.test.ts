import { describe, expect, it } from 'vitest'
import { centuryAnchor, nextCentury } from './logic'

describe('century anchors', () => {
  it('matches the table', () => {
    const table: Record<number, number[]> = {
      0: [1300, 1700, 2100],
      5: [1400, 1800, 2200],
      3: [1500, 1900, 2300],
      2: [1600, 2000, 2400],
    }
    for (const [anchor, centuries] of Object.entries(table)) {
      for (const c of centuries) expect(centuryAnchor(c)).toBe(Number(anchor))
    }
  })

  it('agrees with the real calendar: the anchor is the weekday of 4 April in the century year', () => {
    for (let c = 1600; c <= 2400; c += 100) {
      expect(centuryAnchor(c)).toBe(new Date(Date.UTC(c, 3, 4)).getUTCDay())
    }
  })

  it('stays inside the range and never repeats back to back', () => {
    const seen = new Set<number>()
    let prev: number | null = null
    for (let i = 0; i < 500; i++) {
      const c = nextCentury(1700, 2000, prev)
      expect(c).toBeGreaterThanOrEqual(1700)
      expect(c).toBeLessThanOrEqual(2000)
      expect(c % 100).toBe(0)
      expect(c).not.toBe(prev)
      seen.add(c)
      prev = c
    }
    expect(seen.size).toBe(4)
  })

  it('handles a single-century range', () => {
    expect(nextCentury(1900, 1900, 1900)).toBe(1900)
  })
})
