export function fromLevels(a) {
  if (!a.length || a[0] === null) throw Error('Укажите корень дерева.')

  function make(key) {
    return { key, count: 1, left: null, right: null }
  }

  const root = make(a[0])
  const queue = [root]
  let j = 1

  for (let i = 0; i < queue.length && j < a.length; i++) {
    const node = queue[i]
    for (const side of ['left', 'right']) {
      if (j === a.length) break

      const key = a[j]
      j++
      if (key === null) continue

      const child = make(key)
      node[side] = child
      queue.push(child)
    }
  }

  if (a.slice(j).some(key => key !== null)) throw Error('Для части вершин нет родителя.')
  return root
}
