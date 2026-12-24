export interface MonthDoomsdays {
  name: string
  /** The doomsdays worth memorising (day of the month). March 0 is the last day of February. */
  main: number[]
  /** The same in a leap year, where it differs (January and February). */
  leapMain?: number[]
  remember: string
}

export const MONTHS: MonthDoomsdays[] = [
  {
    name: 'January',
    main: [3],
    leapMain: [4],
    remember: '3rd in 3 years out of 4, 4th in the 4th (leap) year',
  },
  { name: 'February', main: [28], leapMain: [29], remember: 'Last day of February' },
  { name: 'March', main: [0, 14], remember: '"March 0" = last day of Feb · 14/03 = Pi Day' },
  { name: 'April', main: [4, 11], remember: '04/04 double date · 11/04 = day after my birthday' },
  { name: 'May', main: [9], remember: '09/05 → "9 to 5 in the 7-11"' },
  { name: 'June', main: [6], remember: '06/06 double date' },
  { name: 'July', main: [4, 11], remember: '04/07 Independence Day (US) · 11/07 → "7-11"' },
  { name: 'August', main: [8], remember: '08/08 double date' },
  { name: 'September', main: [5], remember: '05/09 → "9 to 5"' },
  { name: 'October', main: [10, 31], remember: '10/10 double date · 31/10 Halloween' },
  { name: 'November', main: [7], remember: '07/11 → "7-11"' },
  { name: 'December', main: [12, 26], remember: '12/12 double date · 26/12 Boxing Day' },
]

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

/** Every doomsday date in a month (0 = January), derived from the memorised one. */
export function allDoomsdays(monthIndex: number, leap = false) {
  const month = MONTHS[monthIndex]
  const key = ((leap && month.leapMain) || month.main)[0]
  const length = DAYS_IN_MONTH[monthIndex] + (leap && monthIndex === 1 ? 1 : 0)
  const days: number[] = []
  // First date in the month on the same weekday as the key (the key can be 0, for March).
  for (let d = ((key + 6) % 7) + 1; d <= length; d += 7) days.push(d)
  return days
}

/** A random month index 0-11, different from the previous one. */
export function nextMonth(prev?: number | null, random: () => number = Math.random) {
  for (;;) {
    const m = Math.floor(random() * 12)
    if (m !== prev) return m
  }
}
