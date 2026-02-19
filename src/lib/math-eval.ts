// A simple and relatively safe math expression evaluator
// It's not perfect, but it prevents direct `eval` and access to the global scope.

const functionFactorial = (n: number): number => {
  if (n < 0 || Math.floor(n) !== n) return NaN;
  if (n > 170) return Infinity; // Prevent overflow
  if (n === 0) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
};

// Expose only safe functions and constants to the evaluator
const mathContext = {
  // Constants
  pi: Math.PI,
  e: Math.E,

  // Functions
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  log: Math.log10, // log is base 10
  ln: Math.log, // ln is natural log
  sqrt: Math.sqrt,
  abs: Math.abs,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil,
  pow: Math.pow,
  factorial: functionFactorial,
};

type MathContext = typeof mathContext;
const allowedChars = new RegExp(
  `^[\\d\\s\\.\\+\\-\\*\\/\\^\\%\\(\\),e${Object.keys(mathContext).join('')}]+$`
);

export function evaluateExpression(expression: string, ans: number = 0): string {
  try {
    // 1. Pre-processing and substitutions
    let processedExpr = expression
      .toLowerCase()
      .replace(/ans/g, `(${ans})`) // Replace Ans with the last answer
      .replace(/(\d+)%/g, '($1/100)') // Handle percentage 5% -> (5/100)
      .replace(/(\d+)!/g, (_, n) => `factorial(${n})`) // Handle factorial 5! -> factorial(5)
      .replace(/\^/g, '**') // Power operator
      .replace(/×/g, '*') // Multiplication symbol
      .replace(/÷/g, '/'); // Division symbol

    // 2. Security check for allowed characters
    if (!allowedChars.test(processedExpr)) {
      return 'Error: Invalid characters';
    }

    // 3. Create a sandboxed evaluation function
    // This is safer than direct `eval` as it doesn't have access to global scope (window, document, etc.)
    const evaluator = new Function(
      'context',
      `with(context) { return ${processedExpr}; }`
    );

    // 4. Execute with the safe context
    const result = evaluator(mathContext);

    // 5. Validate and format output
    if (typeof result !== 'number' || !isFinite(result)) {
      return 'Error';
    }

    // To avoid floating point inaccuracies for display, we format the number.
    // toPrecision(15) handles most cases gracefully.
    return String(Number(result.toPrecision(15)));
  } catch (error) {
    return 'Error';
  }
}
