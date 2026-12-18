export function size(node, distinct) {
  if (!node) return 0
  return distinct ? node.nodes : node.size
}

export function update(node) {
  node.size = size(node.left) + node.count + size(node.right)
  node.nodes = size(node.left, true) + 1 + size(node.right, true)
  return node
}
