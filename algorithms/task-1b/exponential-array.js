import { randomSource } from '../shared/random-source.js'

export function exponentialArray(seed) {
  const rand = randomSource(seed)
  const a = []

  for (let i = 0; i < 50; i++) {
    let x = 10 + rand(41)
    for (let j = 0; j < 20; j++) {
      a.push(x)
      x = Math.floor(27 * x / 10) + rand(10)
    }
  }

  return a.sort((x, y) => x - y)
}
