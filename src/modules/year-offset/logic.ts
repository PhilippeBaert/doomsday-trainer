/** Offset (0-6) that the last two digits of a year add to the century anchor. */
export function yearOffset(yy: number) {
  return (yy + Math.floor(yy / 4)) % 7
}

/** Method A, step by step: from the nearest zero year (00, 28, 56, 84) at or below yy. */
export function zeroYearWorking(yy: number) {
  const zeroYear = 28 * Math.floor(yy / 28)
  const past = yy - zeroYear
  const leaps = Math.floor(past / 4)
  return { zeroYear, past, leaps, sum: past + leaps, offset: (past + leaps) % 7 }
}

/** Method B, step by step: the multiple of 12 at or below yy, then the leftover years. */
export function twelvesWorking(yy: number) {
  const block = 12 * Math.floor(yy / 12)
  const blockOffset = (block / 12) % 7
  const left = yy - block
  const leaps = Math.floor(left / 4)
  const sum = blockOffset + left + leaps
  return { block, blockOffset, left, leaps, sum, offset: sum % 7 }
}

const reduce = (sum: number) => (sum > 6 ? `${sum} → ${sum % 7}` : String(sum))

/** Method A written out, e.g. "from 56: 11 + 2 = 13 → 6". */
export function formatMethodA(yy: number) {
  const a = zeroYearWorking(yy)
  return `from ${twoDigits(a.zeroYear)}: ${a.past} + ${a.leaps} = ${reduce(a.sum)}`
}

/** Method B written out, e.g. "60 gives 5: 5 + 7 + 1 = 13 → 6". */
export function formatMethodB(yy: number) {
  const b = twelvesWorking(yy)
  return `${twoDigits(b.block)} gives ${b.blockOffset}: ${b.blockOffset} + ${b.left} + ${b.leaps} = ${reduce(b.sum)}`
}

/** A random two-digit year 0-99, different from the previous one. */
export function nextYear(prev?: number | null, random: () => number = Math.random) {
  for (;;) {
    const yy = Math.floor(random() * 100)
    if (yy !== prev) return yy
  }
}

export function twoDigits(yy: number) {
  return String(yy).padStart(2, '0')
}
