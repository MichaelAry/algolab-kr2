export function observer(a, x, trace) {
  let comparisons = 0
  let steps = 0
  const history = []

  function record(phase, left, right, index, relation) {
    steps++
    if (trace) history.push({ phase, left, right, index, relation, comparisons })
  }

  function probe(phase, l, r, i) {
    comparisons++

    if (x === a[i]) {
      record(phase, l, r, i, 0)
      return 0
    }

    comparisons++
    const cmp = x < a[i] ? -1 : 1
    record(phase, l, r, i, cmp)
    return cmp
  }

  function outside(phase, l, r) {
    comparisons++
    if (x < a[l]) {
      record(phase, l, r, l, -1)
      return true
    }

    comparisons++
    if (x > a[r]) {
      record(phase, l, r, r, 1)
      return true
    }

    return false
  }

  function result(index) {
    return { index, comparisons, steps, history }
  }

  return { probe, outside, result }
}
