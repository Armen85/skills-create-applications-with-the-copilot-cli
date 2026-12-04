'use strict';

// Supported operations: addition (+), subtraction (-), multiplication (*), and division (/).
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
    default:
      throw new Error(`Unsupported operation "${operator}". Use +, -, *, or /.`);
  }
}

function run(args) {
  if (args.length !== 3) {
    throw new Error('Usage: node src/calculator.js <number> <+|-|*|/> <number>');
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

module.exports = { calculate };
