export function randomSource(seed) {
  let state = seed

  return limit => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return Math.floor(state / 2 ** 32 * limit)
  }
}
