export const MIN_YEAR = 1000
export const MAX_YEAR = 2999

export function isLeapYear(year: number) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

/** Why a year is or is not a leap year, for the correction. */
export function leapReason(year: number) {
  if (year % 400 === 0) return 'Divisible by 400'
  if (year % 100 === 0) return 'Divisible by 100 but not by 400'
  if (year % 4 === 0) return 'Divisible by 4'
  return 'Not divisible by 4'
}

/** Random integer in [min, max] that is a multiple of `step`, or null if there is none. */
function randomMultiple(min: number, max: number, step: number, random: () => number) {
  const first = Math.ceil(min / step)
  const last = Math.floor(max / step)
  if (last < first) return null
  return step * (first + Math.floor(random() * (last - first + 1)))
}

/**
 * A random year in [min, max], different from the previous one when the range allows it.
 * Picking evenly would make "not leap" right three times in four, so the deal is weighted:
 * a fifth are century years (the exceptions), and the rest are half leap, half not.
 */
export function nextLeapQuestion(
  min: number,
  max: number,
  prev?: number | null,
  random: () => number = Math.random,
) {
  for (let attempt = 0; ; attempt++) {
    const roll = random()
    let year: number | null
    if (roll < 0.2) {
      year = randomMultiple(min, max, 100, random)
    } else if (roll < 0.6) {
      year = randomMultiple(min, max, 4, random)
    } else {
      year = min + Math.floor(random() * (max - min + 1))
      if (isLeapYear(year)) year = null
    }
    if (year === null) continue
    if (year !== prev || min === max || attempt > 50) return year
  }
}
