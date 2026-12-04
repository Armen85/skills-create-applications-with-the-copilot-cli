'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { describe, it } = require('node:test');
const { join } = require('node:path');
const { calculate, modulo, power, squareRoot } = require('../calculator');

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

  it('supports modulo, exponentiation, and square root', () => {
    assert.equal(modulo(5, 2), 1);
    assert.equal(power(2, 3), 8);
    assert.equal(squareRoot(16), 4);
    assert.equal(calculate(5, '%', 2), 1);
    assert.equal(calculate(2, '^', 3), 8);
  });

  it('handles additional operation edge cases', () => {
    assert.equal(modulo(-5, 2), -1);
    assert.equal(power(2, -2), 0.25);
    assert.equal(squareRoot(0), 0);
  });

  it('rejects modulo by zero and square roots of negative numbers', () => {
    assert.throws(() => modulo(10, 0), {
      name: 'RangeError',
      message: 'Cannot modulo by zero.',
    });
    assert.throws(() => squareRoot(-1), {
      name: 'RangeError',
      message: 'Cannot calculate the square root of a negative number.',
    });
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
    assert.throws(() => calculate(1, '?', 2), /Unsupported operation/);
  });
});

describe('calculator CLI', () => {
  it('prints the result for a valid calculation', () => {
    const result = runCli('20', '/', '5');

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '4\n');
    assert.equal(result.stderr, '');
  });

  it('supports square root and the new binary operations in the CLI', () => {
    for (const [args, expected] of [
      [['5', '%', '2'], '1\n'],
      [['2', '^', '3'], '8\n'],
      [['sqrt', '16'], '4\n'],
    ]) {
      const result = runCli(...args);
      assert.equal(result.status, 0);
      assert.equal(result.stdout, expected);
      assert.equal(result.stderr, '');
    }
  });

  it('reports a negative square root and exits unsuccessfully', () => {
    const result = runCli('sqrt', '-1');

    assert.equal(result.status, 1);
    assert.equal(result.stderr, 'Cannot calculate the square root of a negative number.\n');
    assert.equal(result.stdout, '');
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
