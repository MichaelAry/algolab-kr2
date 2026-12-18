import { size } from './node-size.js'

export function kth(node, k, distinct = false) {
  if (!Number.isInteger(k) || k < 1 || k > size(node, distinct)) return null

  while (node) {
    const left = size(node.left, distinct)
    if (k <= left) {
      node = node.left
      continue
    }

    const count = distinct ? 1 : node.count
    if (k <= left + count) return node

    k -= left + count
    node = node.right
  }

  return null
}
