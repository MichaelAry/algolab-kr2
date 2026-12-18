import { observer } from '../shared/observer.js'

export function binarySearch(a, x, trace = false) {
  return binaryRange(0, a.length - 1, observer(a, x, trace))
}

export function binaryRange(l, r, log) {
  while (l <= r) {
    const mid = l + Math.floor((r - l) / 2)
    const cmp = log.probe('Бинарный', l, r, mid)

    if (cmp === 0) return log.result(mid)
    if (cmp < 0) r = mid - 1
    else l = mid + 1
  }

  return log.result(-1)
}
