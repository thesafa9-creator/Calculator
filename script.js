const display = document.getElementById('display');
const expressionDisplay = document.getElementById('expression-display');
const detailDisplay = document.getElementById('math-detail');
let currentValue = '0';
let expression = '';
let lastButtonType = null;

function formatExpression(expr) {
  return expr.replace(/\*/g, '×').replace(/\//g, '÷');
}

function updateDisplay() {
  display.textContent = currentValue;
  expressionDisplay.textContent = expression ? formatExpression(expression + currentValue) : currentValue;
}

function updateDetail(text = '') {
  detailDisplay.textContent = text;
}

function inputDigit(digit) {
  updateDetail();
  if (lastButtonType === 'operator' || lastButtonType === 'equals' || currentValue === '0') {
    currentValue = digit;
  } else {
    currentValue += digit;
  }
  lastButtonType = 'digit';
}

function inputDecimal() {
  updateDetail();
  if (lastButtonType === 'operator' || lastButtonType === 'equals') {
    currentValue = '0.';
  } else if (!currentValue.includes('.')) {
    currentValue += '.';
  }
  lastButtonType = 'digit';
}

function handleOperator(nextOperator) {
  updateDetail();
  if (lastButtonType === 'operator') {
    expression = expression.slice(0, -1) + nextOperator;
  } else {
    if (lastButtonType === 'equals') {
      expression = currentValue;
    }
    expression += currentValue + nextOperator;
  }
  lastButtonType = 'operator';
}

function clearAll() {
  currentValue = '0';
  expression = '';
  lastButtonType = null;
  updateDetail();
}

function toggleSign() {
  updateDetail();
  if (currentValue === '0') return;
  currentValue = currentValue.startsWith('-') ? currentValue.slice(1) : `-${currentValue}`;
  lastButtonType = 'digit';
}

function applyPercent() {
  updateDetail();
  currentValue = `${parseFloat(currentValue) / 100}`;
  lastButtonType = 'digit';
}

function handleEquals() {
  if (lastButtonType === 'operator') return;

  const fullExpression = expression + currentValue;
  const result = evaluateExpression(fullExpression);
  const formatted = formatExpression(fullExpression);

  currentValue = `${parseFloat(result.toFixed(10))}`;
  expression = '';
  lastButtonType = 'equals';
  updateDetail(`${formatted} = ${currentValue}`);
}

function evaluateExpression(expr) {
  const tokens = tokenize(expr);
  const rpn = toRPN(tokens);
  return evaluateRPN(rpn);
}

function tokenize(expr) {
  const tokens = [];
  let number = '';

  for (let i = 0; i < expr.length; i += 1) {
    const char = expr[i];

    if (/[0-9.]/.test(char)) {
      number += char;
      continue;
    }

    if (/[+\-*/]/.test(char)) {
      if (number !== '') {
        tokens.push(number);
        number = '';
      }

      if (char === '-' && (tokens.length === 0 || /[+\-*/]/.test(tokens[tokens.length - 1]))) {
        number = '-';
      } else {
        tokens.push(char);
      }
    }
  }

  if (number !== '') {
    tokens.push(number);
  }

  return tokens;
}

function toRPN(tokens) {
  const output = [];
  const operators = [];
  const precedence = { '+': 1, '-': 1, '*': 2, '/': 2 };

  tokens.forEach((token) => {
    if (!Number.isNaN(Number(token))) {
      output.push(token);
      return;
    }

    while (
      operators.length > 0 &&
      precedence[operators[operators.length - 1]] >= precedence[token]
    ) {
      output.push(operators.pop());
    }

    operators.push(token);
  });

  while (operators.length > 0) {
    output.push(operators.pop());
  }

  return output;
}

function evaluateRPN(rpn) {
  const stack = [];

  rpn.forEach((token) => {
    if (!Number.isNaN(Number(token))) {
      stack.push(Number(token));
      return;
    }

    const right = stack.pop();
    const left = stack.pop();
    let result = 0;

    switch (token) {
      case '+':
        result = left + right;
        break;
      case '-':
        result = left - right;
        break;
      case '*':
        result = left * right;
        break;
      case '/':
        result = right === 0 ? 0 : left / right;
        break;
      default:
        result = right;
    }

    stack.push(result);
  });

  return stack.pop() || 0;
}

const buttons = document.querySelector('.buttons');
buttons.addEventListener('click', (event) => {
  const target = event.target;
  if (!target.matches('button')) return;

  const action = target.dataset.action;
  const value = target.dataset.value;

  if (!action && value) {
    if (value === '.') {
      inputDecimal();
    } else {
      inputDigit(value);
    }
  }

  if (action === 'clear') {
    clearAll();
  }

  if (action === 'toggle-sign') {
    toggleSign();
  }

  if (action === 'percent') {
    applyPercent();
  }

  if (value && ['+', '-', '*', '/'].includes(value)) {
    handleOperator(value);
  }

  if (action === 'equals') {
    handleEquals();
  }

  updateDisplay();
});

updateDisplay();
