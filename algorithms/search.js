import { binarySearch } from "./task-1a/binary-search.js";
import { interpolationSearch } from "./task-1a/interpolation-search.js";
import { fibonacciSearch } from "./task-1b/fibonacci-search.js";
import { hybridSearch } from "./task-1b/hybrid-search.js";
import { uniformArray } from "./task-1a/uniform-array.js";
import { exponentialArray } from "./task-1b/exponential-array.js";

export { binarySearch, interpolationSearch, fibonacciSearch, hybridSearch };

export function generateArray(n, m, seed, exponential) {
  if (exponential) return exponentialArray(seed);
  return uniformArray(n, m, seed);
}

export function experiment({ n, m, seed, exponential, x, batch }) {
  const values = generateArray(n, m, seed, exponential);
  const methods = exponential
    ? [fibonacciSearch, hybridSearch]
    : [binarySearch, interpolationSearch];

  const runs = methods.map((find) => find(values, x, true));
  let series = null;
  if (exponential && batch) {
    series = methods.map((find) =>
      values.map((key) => find(values, key).comparisons),
    );
  }

  return { values, runs, series };
}
