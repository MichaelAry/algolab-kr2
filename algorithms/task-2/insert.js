import { update } from "./node-size.js";

export function insert(node, key) {
  if (!node) {
    return { key, count: 1, nodes: 1, size: 1, left: null, right: null };
  }

  if (key === node.key) {
    node.count++;
  } else if (key < node.key) {
    node.left = insert(node.left, key);
  } else {
    node.right = insert(node.right, key);
  }

  return update(node);
}
