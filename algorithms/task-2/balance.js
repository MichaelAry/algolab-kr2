import { kth } from './kth.js'
import { rotateRight } from './rotate-right.js'
import { rotateLeft } from './rotate-left.js'

export function balance(root, onRotate) {
  const holder = { root }

  function lift(parent, side, mid) {
    const node = parent[side]
    if (node === mid) return

    const left = mid.key < node.key
    lift(node, left ? 'left' : 'right', mid)

    parent[side] = left ? rotateRight(node) : rotateLeft(node)
    onRotate?.(holder.root, node.key, mid.key, left ? 'вправо' : 'влево')
  }

  function split(parent, side) {
    const node = parent[side]
    if (!node || node.nodes === 1) return

    const k = Math.ceil(node.nodes / 2)
    const mid = kth(node, k, true)
    lift(parent, side, mid)
    split(mid, 'left')
    split(mid, 'right')
  }

  split(holder, 'root')
  return holder.root
}
