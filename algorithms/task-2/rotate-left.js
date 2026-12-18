import { update } from './node-size.js'

export function rotateLeft(node) {
  const right = node.right
  node.right = right.left
  right.left = node
  update(node)
  return update(right)
}
