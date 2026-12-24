import { centuryAnchor } from '../century-anchors/logic'
import { isLeapYear } from '../leap-years/logic'
import { MONTHS, allDoomsdays } from '../month-doomsdays/logic'
import { DAYS } from '../weekday-numbers/logic'
import { formatMethodA, formatMethodB, yearOffset } from '../year-offset/logic'

/** The Gregorian calendar starts in late 1582; earlier dates used different rules. */
export const MIN_YEAR = 1583
export const MAX_YEAR = 2999

export interface DateQuestion {
  year: number
  /** 0 = January */
  month: number
  day: number
}

/** A random date between 1 January of `from` and 31 December of `to`. */
export function nextDate(
  from: number,
  to: number,
  random: () => number = Math.random,
): DateQuestion {
  const year = from + Math.floor(random() * (to - from + 1))
  const dayOfYear = Math.floor(random() * (isLeapYear(year) ? 366 : 365))
  const date = new Date(Date.UTC(year, 0, 1 + dayOfYear))
  return { year, month: date.getUTCMonth(), day: date.getUTCDate() }
}

export function formatDate(q: DateQuestion) {
  return `${q.day} ${MONTHS[q.month].name} ${q.year}`
}

/** Every step of the Doomsday rule for a date, as numbers. */
export function solve(q: DateQuestion) {
  const century = Math.floor(q.year / 100) * 100
  const yy = q.year % 100
  const anchor = centuryAnchor(century)
  const offset = yearOffset(yy)
  const doomsday = (anchor + offset) % 7

  const leap = isLeapYear(q.year)
  // Doomsday dates to count from; "March 0" (the last day of February) is one of the memorised ones.
  const inMonth = [...(q.month === 2 ? [0] : []), ...allDoomsdays(q.month, leap)]
  // The one closest to the asked day: at most 6 days away, at the very start or end of a month.
  const nearest = inMonth.reduce((best, d) =>
    Math.abs(d - q.day) < Math.abs(best - q.day) ? d : best,
  )
  // The memorised date for the month to start from (skipping "March 0").
  const memorised = ((leap && MONTHS[q.month].leapMain) || MONTHS[q.month].main).filter(
    (d) => d > 0,
  )
  const known = memorised.reduce((best, d) =>
    Math.abs(d - nearest) < Math.abs(best - nearest) ? d : best,
  )
  const shift = q.day - nearest

  return {
    century,
    yy,
    anchor,
    offset,
    doomsday,
    leap,
    known,
    nearest,
    shift,
    weekday: (((doomsday + shift) % 7) + 7) % 7,
  }
}

export function weekdayOf(q: DateQuestion) {
  return solve(q).weekday
}

export interface Explanation {
  century: string
  year: string
  methodA: string
  methodB: string
  doomsday: string
  date: string
}

/** The worked solution, one line per step. */
export function explain(q: DateQuestion): Explanation {
  const s = solve(q)
  const m = q.month + 1
  const sum = s.anchor + s.offset
  const doomsdayName = DAYS[s.doomsday].name

  let date = `${s.known}/${m} is a doomsday`
  if (s.leap && q.month < 2) date += ' (leap year)'
  if (s.nearest !== s.known) date += `, so ${s.nearest}/${m} is too`
  if (s.shift === 0) {
    date += ` → ${doomsdayName} (${s.weekday})`
  } else {
    const signed = (n: number) => `${n > 0 ? '+' : '−'}${Math.abs(n)}`
    let days = `${signed(s.shift)} day${Math.abs(s.shift) === 1 ? '' : 's'}`
    // Counting 4 or more days one way is easier as 3 or fewer the other way.
    if (Math.abs(s.shift) > 3)
      days += ` (same as ${signed(s.shift > 0 ? s.shift - 7 : s.shift + 7)})`
    date += ` → ${doomsdayName}, ${days} → ${q.day}/${m} is ${DAYS[s.weekday].name} (${s.weekday})`
  }

  return {
    century: `Century ${s.century} → ${DAYS[s.anchor].name} (${s.anchor})`,
    year: `Year ${String(s.yy).padStart(2, '0')} → offset ${s.offset}`,
    methodA: formatMethodA(s.yy),
    methodB: formatMethodB(s.yy),
    doomsday: `${s.anchor} + ${s.offset} = ${sum}${sum > 6 ? ` → ${sum - 7}` : ''} = ${doomsdayName} → doomsday ${q.year}`,
    date,
  }
}
