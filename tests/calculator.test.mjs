import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../calculator.js';

for (const [ending, direction, tip, total, actual] of [
  [100, 'up',   866, 5100, 20.45],
  [100, 'down', 766, 5000, 18.09],
  [75,  'down', 841, 5075, 19.86],
  [50,  'down', 816, 5050, 19.27],
  [25,  'down', 791, 5025, 18.68],
  [0,   'up',   847, 5081, 20],
]) {
  test(`$42.34 at 20% rounded ${direction} to ${ending}¢ (0 = Off)`, () => {
    const result = calculate(4234, 20, ending, direction);
    assert.equal(result.tip, tip);
    assert.equal(result.total, total);
    assert.equal(result.actual, actual);
    assert.equal(result.selected, ending);
    assert.equal(result.belowBill, false);
  });
}

test('Up uses the original cents and offers only reachable endings', () => {
  for (const [ending, expected] of [[0, 7113], [25, 7125], [50, 7150], [75, 7175], [100, 7200]]) {
    const result = calculate(5977, 19, ending, 'up');
    assert.equal(result.subtotal, 7113);
    assert.equal(result.total, expected);
    assert.deepEqual(result.available, [0, 25, 50, 75, 100]);
  }
  const changed = calculate(5996, 19, 25, 'up');
  assert.equal(changed.subtotal, 7135);
  assert.deepEqual(changed.available, [0, 50, 75, 100]);
  assert.equal(changed.selected, 50);
  assert.equal(changed.total, 7150);
  assert.equal(calculate(4234, 20, 75, 'up').selected, 100);
});

test('Down mirrors Up and can select a lower ending or the whole dollar', () => {
  const result = calculate(5996, 19, 75, 'down');
  assert.deepEqual(result.available, [0, 25, 100]);
  assert.equal(result.selected, 25);
  assert.equal(result.total, 7125);
  assert.equal(calculate(5996, 19, 100, 'down').total, 7100);
  assert.equal(calculate(5977, 19, 25, 'down').total, 7100);
});

test('exact endings, zero target and empty bill', () => {
  for (const direction of ['up', 'down']) {
    assert.equal(calculate(2500, 20, 100, direction).total, 3000);
    for (const ending of [25, 50, 75]) {
      const result = calculate(1000 + ending, 1, ending, direction);
      assert.equal(result.available.includes(ending), direction === 'down');
      const exact = calculate(800 + ending * 0.8, 25, ending, direction);
      assert.equal(exact.selected, ending);
      assert.equal(exact.total, 1000 + ending);
    }
    for (const ending of [0, 25, 50, 75, 100]) {
      assert.equal(calculate(4234, 0, ending, direction).total, 4234);
      const empty = calculate(0, 20, ending, direction);
      assert.equal(empty.total, 0);
      assert.equal(empty.actual, null);
    }
  }
});

test('half cents round up, actual percentages can exceed 100%', () => {
  assert.equal(calculate(1010, 15, 0, 'up').tip, 152);
  assert.equal(calculate(1, 20, 100, 'up').actual, 9900);
});

test('rounding down never discounts the bill', () => {
  const result = calculate(110, 20, 100, 'down');
  assert.equal(result.belowBill, true);
  assert.equal(result.total, 110);
  assert.equal(result.tip, 0);
});

test('previews show the payable total for every available ending', () => {
  const up = calculate(5996, 19, 50, 'up');
  assert.deepEqual(up.totals, { 0: 7135, 50: 7150, 75: 7175, 100: 7200 });
  assert.equal(up.total - up.subtotal, 15);
  const down = calculate(5996, 19, 25, 'down');
  assert.deepEqual(down.totals, { 0: 7135, 25: 7125, 100: 7100 });
  assert.equal(down.total - down.subtotal, -10);
});

test('receipt compares the base and final amounts independently of direction', () => {
  const down = calculate(5413, 20, 100, 'down');
  assert.equal(down.baseTip, 1083);
  assert.equal(down.subtotal, 6496);
  assert.equal(down.tip, 987);
  assert.equal(down.total, 6400);
  assert.equal(down.actual, 18.23);
  const up = calculate(5413, 20, 100, 'up');
  assert.equal(up.baseTip, down.baseTip);
  assert.equal(up.subtotal, down.subtotal);
  assert.equal(up.total, 6500);
});

test('receipt totals match the payable bill when capped or rounding is off', () => {
  const down = calculate(110, 20, 100, 'down');
  assert.equal(down.totals[100], 110);
  assert.equal(down.baseTip, 22);
  assert.equal(down.tip, 0);
  const off = calculate(3716, 20, 0, 'up');
  assert.equal(off.baseTip, off.tip);
  assert.equal(off.subtotal, off.total);
});
