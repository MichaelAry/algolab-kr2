import { update } from './node-size.js'

export function rotateRight(node) {
  const left = node.left
  node.left = left.right
  left.right = node
  update(node)
  return update(left)
}
