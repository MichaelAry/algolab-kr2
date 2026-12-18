import { observer } from '../shared/observer.js'

export function fibonacciSearch(a, x, trace = false) {
  const log = observer(a, x, trace)
  let prev = 1
  let size = 1

  while (size < a.length) {
    const sum = prev + size
    prev = size
    size = sum
  }

  let l = 0
  let r = a.length - 1

  while (l <= r) {
    const split = size - prev
    const i = size <= 1 ? l : Math.min(l + split - 1, r)
    const cmp = log.probe('Фибоначчи', l, r, i)

    if (cmp === 0) return log.result(i)
    if (cmp > 0) {
      l = i + 1
      size = prev
      prev = split
    } else {
      r = i - 1
      size = split
      prev -= split
    }
  }

  return log.result(-1)
}
