export function traverse(root, reverse = false) {
  const keys = []

  function visit(node) {
    if (!node) return

    visit(reverse ? node.right : node.left)
    for (let i = 0; i < node.count; i++) {
      keys.push(node.key)
    }
    visit(reverse ? node.left : node.right)
  }

  visit(root)
  return keys
}
