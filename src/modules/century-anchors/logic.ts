export const MIN_CENTURY = 1300
export const MAX_CENTURY = 2400

/** Anchor day number (0 = Sunday) of a century such as 1900. Repeats every 400 years: 2, 0, 5, 3. */
export function centuryAnchor(century: number) {
  const c = Math.floor(century / 100)
  return (5 * (((c % 4) + 4) % 4) + 2) % 7
}

/** A random century in [min, max], different from the previous one when the range allows it. */
export function nextCentury(
  min: number,
  max: number,
  prev?: number | null,
  random: () => number = Math.random,
) {
  const count = (max - min) / 100 + 1
  for (;;) {
    const century = min + 100 * Math.floor(random() * count)
    if (count === 1 || century !== prev) return century
  }
}
