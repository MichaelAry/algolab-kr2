import { insert } from './insert.js'

function build(keys) {
  let root = null
  for (const key of keys) {
    root = insert(root, key)
  }
  return root
}

export { build as buildBST }
