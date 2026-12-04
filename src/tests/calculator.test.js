'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { describe, it } = require('node:test');
const { join } = require('node:path');
const { calculate } = require('../calculator');

const calculatorPath = join(__dirname, '..', 'calculator.js');

function runCli(...args) {
  return spawnSync(process.execPath, [calculatorPath, ...args], { encoding: 'utf8' });
}

describe('calculate', () => {
  it('handles the four operations shown in the example image', () => {
    const examples = [
      [2, '+', 3, 5],
      [10, '-', 4, 6],
      [45, '*', 2, 90],
      [20, '/', 5, 4],
    ];

    for (const [left, operator, right, expected] of examples) {
      assert.equal(calculate(left, operator, right), expected);
    }
  });

  it('supports decimal and negative operands', () => {
    assert.equal(calculate(1.25, '+', 2.5), 3.75);
    assert.equal(calculate(-10, '-', -4), -6);
    assert.equal(calculate(-4.5, '*', 2), -9);
    assert.equal(calculate(-9, '/', 3), -3);
  });

  it('rejects division by zero, including negative zero', () => {
    assert.throws(() => calculate(20, '/', 0), {
      name: 'RangeError',
      message: 'Cannot divide by zero.',
    });
    assert.throws(() => calculate(20, '/', -0), RangeError);
  });

  it('rejects non-finite operands', () => {
    for (const operand of [NaN, Infinity, -Infinity]) {
      assert.throws(() => calculate(operand, '+', 1), TypeError);
      assert.throws(() => calculate(1, '+', operand), TypeError);
    }
  });

  it('rejects unsupported operators', () => {
    assert.throws(() => calculate(1, '%', 2), /Unsupported operation/);
  });
});

describe('calculator CLI', () => {
  it('prints the result for a valid calculation', () => {
    const result = runCli('20', '/', '5');

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '4\n');
    assert.equal(result.stderr, '');
  });

  it('reports division by zero and exits unsuccessfully', () => {
    const result = runCli('20', '/', '0');

    assert.equal(result.status, 1);
    assert.equal(result.stderr, 'Cannot divide by zero.\n');
    assert.equal(result.stdout, '');
  });

  it('shows usage when the argument count is incorrect', () => {
    const result = runCli('20', '+');

    assert.equal(result.status, 1);
    assert.match(result.stderr, /Usage: node src\/calculator\.js/);
  });

  it('rejects invalid numeric operands', () => {
    const result = runCli('twenty', '+', '5');

    assert.equal(result.status, 1);
    assert.equal(result.stderr, 'Operands must be finite numbers.\n');
  });
});
