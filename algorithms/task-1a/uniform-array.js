import { randomSource } from '../shared/random-source.js'

export function uniformArray(n, m, seed) {
  const rand = randomSource(seed)
  const a = []
  for (let i = 0; i < n; i++) {
    a.push(rand(m + 1))
  }
  return a.sort((x, y) => x - y)
}
