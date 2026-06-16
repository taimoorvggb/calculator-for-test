/**
 * Safe Mathematical Expression Parser
 * Implements the Shunting-Yard algorithm to evaluate algebraic expressions
 * with standard operator precedence, unary functions, and parentheses.
 * Completely avoids using standard JavaScript 'eval'.
 */

// Define standard operator precedence and associativity
interface Operator {
  precedence: number;
  associativity: 'Left' | 'Right';
}

const OPERATORS: Record<string, Operator> = {
  '+': { precedence: 2, associativity: 'Left' },
  '-': { precedence: 2, associativity: 'Left' },
  '*': { precedence: 3, associativity: 'Left' },
  '/': { precedence: 3, associativity: 'Left' },
  '^': { precedence: 4, associativity: 'Right' },
};

const FUNCTIONS = new Set(['sin', 'cos', 'tan', 'sqrt', 'ln', 'log', 'abs']);

export function evaluateExpression(expr: string, angleMode: 'deg' | 'rad' = 'rad'): string {
  try {
    // 1. Sanitize expression
    let sanitized = expr
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/π/g, Math.PI.toString())
      .replace(/\be\b/g, Math.E.toString())
      .trim();

    // 2. Tokenize
    const tokens = tokenize(sanitized);
    if (tokens.length === 0) return '0';

    // 3. Convert to Postfix (Reverse Polish Notation) using Shunting-Yard
    const postfix = shuntingYard(tokens);

    // 4. Evaluate Postfix expression
    const result = evaluatePostfix(postfix, angleMode);
    
    // 5. Handle special numbers or formatting
    if (isNaN(result)) return 'Error';
    if (!isFinite(result)) {
      if (result > 0) return '∞';
      if (result < 0) return '-∞';
      return 'Error';
    }

    // Rounding to avoid precision issues like 0.1 + 0.2 = 0.30000000004
    // Keep up to 10 decimal places, but strip trailing zeroes
    const formattedResult = Number(result.toFixed(10)).toString();
    return formattedResult;
  } catch (error) {
    console.error("Math parser error:", error);
    return 'Error';
  }
}

function tokenize(expr: string): string[] {
  const tokens: string[] = [];
  let i = 0;

  while (i < expr.length) {
    const char = expr[i];

    // Skip whitespace
    if (/\s/.test(char)) {
      i++;
      continue;
    }

    // Handle multi-character numbers (including decimals and scientific notation)
    if (/\d/.test(char) || char === '.') {
      let numStr = '';
      // Parse main number
      while (i < expr.length && (/\d/.test(expr[i]) || expr[i] === '.')) {
        numStr += expr[i];
        i++;
      }
      
      // Parse scientific notation like 1e+5 or 1e-5
      if (i < expr.length && (expr[i] === 'e' || expr[i] === 'E')) {
        // Look ahead to check if it's scientific notation rather than the constant e
        const nextChar = expr[i + 1];
        if (nextChar && (/\d/.test(nextChar) || nextChar === '+' || nextChar === '-')) {
          numStr += expr[i]; // add e
          i++;
          if (expr[i] === '+' || expr[i] === '-') {
            numStr += expr[i];
            i++;
          }
          while (i < expr.length && /\d/.test(expr[i])) {
            numStr += expr[i];
            i++;
          }
        }
      }
      tokens.push(numStr);
      continue;
    }

    // Handle alpha characters (for functions like sin, cos, sqrt)
    if (/[a-zA-Z]/.test(char)) {
      let funcStr = '';
      while (i < expr.length && /[a-zA-Z]/.test(expr[i])) {
        funcStr += expr[i];
        i++;
      }
      if (FUNCTIONS.has(funcStr)) {
        tokens.push(funcStr);
      } else {
        // Unknown word, might be treated as constants but fallback to separate characters
        for (const c of funcStr) {
          tokens.push(c);
        }
      }
      continue;
    }

    // Handle operators and parentheses
    if (['+', '-', '*', '/', '^', '(', ')'].includes(char)) {
      // Unary sign check: If a minus/plus is at the start or after another operator / parenthesis
      if ((char === '-' || char === '+') && (tokens.length === 0 || lastTokenIsOperatorOrLeftBracket(tokens[tokens.length - 1]))) {
        // It's a unary prefix operator. We'll represent it as a zero placeholder initially, E.g. (-5) is (0-5)
        // This is highly robust that doesn't require a dedicated unary processing layer.
        tokens.push('0');
      }
      tokens.push(char);
      i++;
      continue;
    }

    // Fallback: skip unrecognized characters
    i++;
  }

  return tokens;
}

function lastTokenIsOperatorOrLeftBracket(token: string): boolean {
  return ['+', '-', '*', '/', '^', '('].includes(token) || FUNCTIONS.has(token);
}

function shuntingYard(tokens: string[]): string[] {
  const outputQueue: string[] = [];
  const operatorStack: string[] = [];

  for (const token of tokens) {
    if (!isNaN(parseFloat(token)) && isFinite(Number(token))) {
      // If token is a number, push it to output
      outputQueue.push(token);
    } else if (FUNCTIONS.has(token)) {
      // If token is a function, push it to operator stack
      operatorStack.push(token);
    } else if (token in OPERATORS) {
      // If token is an operator
      let o1 = token;
      let o2 = operatorStack[operatorStack.length - 1];

      while (
        o2 &&
        (FUNCTIONS.has(o2) ||
          (o2 in OPERATORS &&
            (OPERATORS[o1].associativity === 'Left'
              ? OPERATORS[o1].precedence <= OPERATORS[o2].precedence
              : OPERATORS[o1].precedence < OPERATORS[o2].precedence)))
      ) {
        outputQueue.push(operatorStack.pop()!);
        o2 = operatorStack[operatorStack.length - 1];
      }
      operatorStack.push(o1);
    } else if (token === '(') {
      // If token is a left bracket
      operatorStack.push(token);
    } else if (token === ')') {
      // If token is a right bracket
      while (operatorStack.length > 0 && operatorStack[operatorStack.length - 1] !== '(') {
        outputQueue.push(operatorStack.pop()!);
      }
      if (operatorStack.length === 0) {
        throw new Error('Mismatched parentheses');
      }
      operatorStack.pop(); // Pop '('
    }
  }

  while (operatorStack.length > 0) {
    const operator = operatorStack.pop()!;
    if (operator === '(' || operator === ')') {
      throw new Error('Mismatched parentheses');
    }
    outputQueue.push(operator);
  }

  return outputQueue;
}

function evaluatePostfix(postfix: string[], angleMode: 'deg' | 'rad'): number {
  const stack: number[] = [];

  for (const token of postfix) {
    if (!isNaN(parseFloat(token)) && isFinite(Number(token))) {
      stack.push(Number(token));
    } else if (FUNCTIONS.has(token)) {
      if (stack.length < 1) throw new Error('Insufficient operands for function');
      const arg = stack.pop()!;
      let value = 0;

      switch (token) {
        case 'sin':
          value = Math.sin(angleMode === 'deg' ? (arg * Math.PI) / 180 : arg);
          // Standard cleanup for sin(pi) or sin(180) returning very tiny values E.g. 1e-16
          if (Math.abs(value) < 1e-14) value = 0;
          break;
        case 'cos':
          value = Math.cos(angleMode === 'deg' ? (arg * Math.PI) / 180 : arg);
          if (Math.abs(value) < 1e-14) value = 0;
          break;
        case 'tan':
          {
            const radAngle = angleMode === 'deg' ? (arg * Math.PI) / 180 : arg;
            // tan(90 deg) or tan(pi/2) is undefined/infinite
            const cosVal = Math.cos(radAngle);
            if (Math.abs(cosVal) < 1e-14) {
              return Infinity; // Trigger overflow/Error
            }
            value = Math.sin(radAngle) / cosVal;
            if (Math.abs(value) < 1e-14) value = 0;
          }
          break;
        case 'sqrt':
          if (arg < 0) throw new Error('Square root of negative number');
          value = Math.sqrt(arg);
          break;
        case 'ln':
          if (arg <= 0) throw new Error('Natural logarithm of non-positive number');
          value = Math.log(arg);
          break;
        case 'log':
          if (arg <= 0) throw new Error('Logarithm of non-positive number');
          value = Math.log10(arg);
          break;
        case 'abs':
          value = Math.abs(arg);
          break;
        default:
          throw new Error(`Unknown function: ${token}`);
      }
      stack.push(value);
    } else if (token in OPERATORS) {
      if (stack.length < 2) throw new Error('Insufficient operands for operator');
      const b = stack.pop()!;
      const a = stack.pop()!;
      let value = 0;

      switch (token) {
        case '+':
          value = a + b;
          break;
        case '-':
          value = a - b;
          break;
        case '*':
          value = a * b;
          break;
        case '/':
          if (b === 0) throw new Error('Division by zero');
          value = a / b;
          break;
        case '^':
          value = Math.pow(a, b);
          break;
        default:
          throw new Error(`Unknown operator: ${token}`);
      }
      stack.push(value);
    }
  }

  if (stack.length !== 1) {
    throw new Error('Invalid expression state');
  }

  return stack[0];
}
