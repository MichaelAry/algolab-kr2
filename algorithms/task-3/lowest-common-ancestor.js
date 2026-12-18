export function lowestCommonAncestor(root, p, q) {
  if (!root || !p || !q) return null

  const parents = new Map()
  parents.set(root, null)
  const stack = [root]

  while (stack.length && (!parents.has(p) || !parents.has(q))) {
    const node = stack.pop()
    for (const child of [node.left, node.right]) {
      if (!child) continue
      parents.set(child, node)
      stack.push(child)
    }
  }

  if (!parents.has(p) || !parents.has(q)) return null

  const path = new Set()
  for (let node = p; node; node = parents.get(node)) {
    path.add(node)
  }
  for (let node = q; node; node = parents.get(node)) {
    if (path.has(node)) return node
  }

  return null
}
