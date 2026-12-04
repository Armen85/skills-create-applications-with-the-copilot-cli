'use strict';

function modulo(a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new TypeError('Operands must be finite numbers.');
  }
  if (b === 0) {
    throw new RangeError('Cannot modulo by zero.');
  }
  return a % b;
}

function power(base, exponent) {
  if (!Number.isFinite(base) || !Number.isFinite(exponent)) {
    throw new TypeError('Operands must be finite numbers.');
  }
  return base ** exponent;
}

function squareRoot(n) {
  if (!Number.isFinite(n)) {
    throw new TypeError('Operand must be a finite number.');
  }
  if (n < 0) {
    throw new RangeError('Cannot calculate the square root of a negative number.');
  }
  return Math.sqrt(n);
}

function calculate(left, operator, right) {
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    throw new TypeError('Operands must be finite numbers.');
  }

  switch (operator) {
    case '+':
      return left + right;
    case '-':
      return left - right;
    case '*':
      return left * right;
    case '/':
      if (right === 0) {
        throw new RangeError('Cannot divide by zero.');
      }
      return left / right;
    case '%':
      return modulo(left, right);
    case '^':
      return power(left, right);
    default:
      throw new Error(`Unsupported operation "${operator}". Use +, -, *, /, %, or ^.`);
  }
}

function run(args) {
  if (args.length === 2 && args[0] === 'sqrt') {
    const input = args[1];
    const operand = Number(input);
    if (input.trim() === '' || !Number.isFinite(operand)) {
      throw new TypeError('Operand must be a finite number.');
    }
    console.log(squareRoot(operand));
    return;
  }

  if (args.length !== 3) {
    throw new Error('Usage: node src/calculator.js <number> <+|-|*|/|%|^> <number> or node src/calculator.js sqrt <number>');
  }

  const [leftInput, operator, rightInput] = args;
  const left = Number(leftInput);
  const right = Number(rightInput);

  if (leftInput.trim() === '' || rightInput.trim() === '' || !Number.isFinite(left) || !Number.isFinite(right)) {
    throw new TypeError('Operands must be finite numbers.');
  }

  console.log(calculate(left, operator, right));
}

if (require.main === module) {
  try {
    run(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { calculate, modulo, power, squareRoot };
