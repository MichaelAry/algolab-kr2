import { observer } from '../shared/observer.js'

export function interpolationIndex(a, x, l, r) {
  const span = a[r] - a[l]
  if (span === 0) return l
  return l + Math.floor((x - a[l]) * (r - l) / span)
}

export function interpolationSearch(a, x, trace = false) {
  const log = observer(a, x, trace)
  let l = 0
  let r = a.length - 1

  while (l <= r) {
    if (log.outside('Интерполяция', l, r)) break

    const i = interpolationIndex(a, x, l, r)
    const cmp = log.probe('Интерполяция', l, r, i)
    if (cmp === 0) return log.result(i)
    if (cmp < 0) r = i - 1
    else l = i + 1
  }

  return log.result(-1)
}
