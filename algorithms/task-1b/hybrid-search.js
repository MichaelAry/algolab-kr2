import { observer } from '../shared/observer.js'
import { interpolationIndex } from '../task-1a/interpolation-search.js'
import { binaryRange } from '../task-1a/binary-search.js'

export function hybridSearch(a, x, trace = false) {
  const log = observer(a, x, trace)
  const n = a.length
  let l = 0
  let r = n - 1

  while (l <= r) {
    const remaining = r - l + 1
    if (remaining < n / 2) return binaryRange(l, r, log)
    if (log.outside('Интерполяция', l, r)) break

    const i = interpolationIndex(a, x, l, r)
    const cmp = log.probe('Интерполяция', l, r, i)
    if (cmp === 0) return log.result(i)
    if (cmp < 0) r = i - 1
    else l = i + 1
  }

  return log.result(-1)
}
