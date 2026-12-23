import assert from 'node:assert/strict';
import { hang, hangRows } from '../src/utilities/hang.ts';

const ratios = Array.from({ length: 100 }, (_, index) => [0.55, 0.8, 1, 1.4, 2][index % 5]);
const direction = 'rows';
const gap = 0.012;
const start = performance.now();
const result = hang(ratios, { aspect: 2.4, gap, direction, maxGroup: 5 });
const elapsed = performance.now() - start;

assert.equal(result.boxes.length, ratios.length);
assert.ok(elapsed < 500, `The wall took ${elapsed.toFixed(1)} ms to lay out.`);
for (const [index, box] of result.boxes.entries()) {
  assert.ok(box.width > 0);
  assert.ok(box.x >= 0 && box.x + box.width <= 1 + 1e-10);
  assert.ok(box.y >= 0 && box.y + box.width / ratios[index] <= 1 / result.aspect + 1e-10);
}
console.log(`${ratios.length} works in ${elapsed.toFixed(1)} ms`);

// Full rows: the parts of a row add up to its width, and no work is lost.
for (const count of [1, 2, 3, 9, 75]) {
  const rows = hangRows(ratios.slice(0, count), 3.3, 5);
  assert.equal(rows.length, count);
  for (let index = 0; index < rows.length; index += rows[index].count) {
    const row = rows.slice(index, index + rows[index].count);
    assert.ok(Math.abs(row.reduce((sum, { part }) => sum + part, 0) - 1) < 1e-6);
  }
}

// On a telephone, no work is narrower than the smallest part of its row.
for (const count of [1, 2, 3, 9, 75]) {
  const rows = hangRows(ratios.slice(0, count), 1.5, 2, 0.3);
  assert.equal(rows.length, count);
  assert.ok(rows.every(({ part }) => part >= 0.3 - 1e-6));
}
