/**
 * Calculator – script.js
 * -------------------------------------------------------
 * Uses event listeners, if-else statements, and loops
 * to handle all calculator logic.
 * -------------------------------------------------------
 */

// ============================================================
// State
// ============================================================

let currentValue   = '0';   // What is shown in the large display
let expressionStr  = '';     // Running expression string shown above
let firstOperand   = null;   // Stored numeric operand
let pendingOp      = null;   // Pending operator symbol ('+', '-', '×', '÷')
let shouldReplace  = false;  // Whether the next digit press starts fresh

// ============================================================
// DOM References
// ============================================================

const currentEl    = document.getElementById('current');
const expressionEl = document.getElementById('expression');
const buttons      = document.querySelectorAll('.btn');

// ============================================================
// Utility – Update the Display
// ============================================================

function updateDisplay() {
  currentEl.textContent    = currentValue;
  expressionEl.textContent = expressionStr;

  // Dynamically shrink font for long numbers
  const len = currentValue.length;

  // Remove previous size classes before reassigning
  currentEl.classList.remove('small', 'xsmall');

  if (len > 12) {
    currentEl.classList.add('xsmall');
  } else if (len > 9) {
    currentEl.classList.add('small');
  }
}

// ============================================================
// Utility – Highlight the active operator button
// ============================================================

function highlightOperator(op) {
  // Loop through all operator buttons and toggle the active class
  for (const btn of buttons) {
    if (btn.dataset.action === 'operator') {
      if (btn.dataset.value === op) {
        btn.classList.add('active-op');
      } else {
        btn.classList.remove('active-op');
      }
    }
  }
}

function clearOperatorHighlight() {
  for (const btn of buttons) {
    btn.classList.remove('active-op');
  }
}

// ============================================================
// Utility – Format a result number cleanly
// ============================================================

function formatResult(num) {
  if (!isFinite(num)) return 'Error';

  // Limit floating-point noise (e.g. 0.1 + 0.2 = 0.3, not 0.30000000000000004)
  let str = parseFloat(num.toPrecision(12)).toString();

  // If the string is extremely long, fall back to exponential notation
  if (str.length > 15) {
    str = num.toExponential(6);
  }

  return str;
}

// ============================================================
// Core Actions
// ============================================================

/**
 * Append a digit (0-9) to the current value.
 */
function inputDigit(digit) {
  if (shouldReplace) {
    // Start a fresh number after an operator was pressed
    currentValue  = digit;
    shouldReplace = false;
  } else {
    // Prevent multiple leading zeros (e.g. "007" → not allowed)
    if (currentValue === '0' && digit !== '.') {
      currentValue = digit;
    } else {
      // Limit display length to 15 characters
      if (currentValue.length < 15) {
        currentValue += digit;
      }
    }
  }
}

/**
 * Append a decimal point, ensuring only one exists.
 */
function inputDecimal() {
  if (shouldReplace) {
    currentValue  = '0.';
    shouldReplace = false;
    return;
  }
  // Only add a decimal if one doesn't already exist
  if (!currentValue.includes('.')) {
    currentValue += '.';
  }
}

/**
 * Handle an operator button press (+, -, ×, ÷).
 */
function inputOperator(op) {
  const current = parseFloat(currentValue);

  if (firstOperand !== null && !shouldReplace) {
    // Chain calculation: perform the pending operation first
    const result = calculate(firstOperand, current, pendingOp);
    currentValue = formatResult(result);

    if (currentValue === 'Error') {
      expressionStr = 'Error';
      firstOperand  = null;
      pendingOp     = null;
      shouldReplace = true;
      updateDisplay();
      clearOperatorHighlight();
      return;
    }

    firstOperand  = parseFloat(currentValue);
    expressionStr = `${firstOperand} ${op}`;
  } else {
    firstOperand  = current;
    expressionStr = `${currentValue} ${op}`;
  }

  pendingOp     = op;
  shouldReplace = true;

  highlightOperator(op);
  updateDisplay();
}

/**
 * Perform the calculation when = is pressed.
 */
function inputEquals() {
  if (firstOperand === null || pendingOp === null) return;

  const secondOperand = parseFloat(currentValue);

  // Build a complete expression string before calculating
  expressionStr = `${firstOperand} ${pendingOp} ${secondOperand} =`;

  const result  = calculate(firstOperand, secondOperand, pendingOp);
  currentValue  = formatResult(result);

  // Reset state for next operation
  firstOperand  = null;
  pendingOp     = null;
  shouldReplace = true;

  clearOperatorHighlight();
  updateDisplay();
}

/**
 * Arithmetic engine – applies one operator to two operands.
 * Uses if-else statements as required.
 */
function calculate(a, b, op) {
  if (op === '+') {
    return a + b;
  } else if (op === '-') {
    return a - b;
  } else if (op === '×') {
    return a * b;
  } else if (op === '÷') {
    // Edge case: division by zero
    if (b === 0) return Infinity;
    return a / b;
  }
  return b; // Fallback – should never reach here
}

/**
 * Clear / Reset everything.
 */
function clearAll() {
  currentValue  = '0';
  expressionStr = '';
  firstOperand  = null;
  pendingOp     = null;
  shouldReplace = false;

  clearOperatorHighlight();
  updateDisplay();
}

/**
 * Delete the last character (backspace).
 */
function deleteLast() {
  if (shouldReplace) return; // Nothing to delete mid-operation

  if (currentValue.length > 1) {
    currentValue = currentValue.slice(0, -1);
  } else {
    currentValue = '0';
  }

  updateDisplay();
}

/**
 * Toggle positive / negative sign.
 */
function toggleSign() {
  if (currentValue === '0' || currentValue === 'Error') return;

  if (currentValue.startsWith('-')) {
    currentValue = currentValue.slice(1);
  } else {
    currentValue = '-' + currentValue;
  }

  updateDisplay();
}

/**
 * Convert the current value to a percentage.
 */
function applyPercent() {
  const num = parseFloat(currentValue);
  if (isNaN(num)) return;

  currentValue = formatResult(num / 100);
  updateDisplay();
}

// ============================================================
// Event Listeners – Button Clicks
// ============================================================

/**
 * A single delegated listener on the button grid handles all
 * button actions via data-action attributes.
 */
document.querySelector('.buttons').addEventListener('click', function (e) {
  // Walk up the DOM to find the actual .btn element (handles click on inner elements)
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const action = btn.dataset.action;
  const value  = btn.dataset.value;

  // Route to the appropriate handler using if-else
  if (action === 'number') {
    inputDigit(value);
    updateDisplay();

  } else if (action === 'decimal') {
    inputDecimal();
    updateDisplay();

  } else if (action === 'operator') {
    inputOperator(value);

  } else if (action === 'equals') {
    inputEquals();

  } else if (action === 'clear') {
    clearAll();

  } else if (action === 'backspace') {
    deleteLast();

  } else if (action === 'toggle-sign') {
    toggleSign();

  } else if (action === 'percent') {
    applyPercent();
  }
});

// ============================================================
// Event Listeners – Keyboard Support
// ============================================================

document.addEventListener('keydown', function (e) {
  const key = e.key;

  // Digits 0-9
  if (key >= '0' && key <= '9') {
    inputDigit(key);
    updateDisplay();

  // Decimal point
  } else if (key === '.') {
    inputDecimal();
    updateDisplay();

  // Operators
  } else if (key === '+') {
    inputOperator('+');
  } else if (key === '-') {
    inputOperator('-');
  } else if (key === '*') {
    inputOperator('×');
  } else if (key === '/') {
    e.preventDefault(); // Prevent browser quick-find shortcut
    inputOperator('÷');

  // Equals / Enter
  } else if (key === '=' || key === 'Enter') {
    inputEquals();

  // Escape → Clear
  } else if (key === 'Escape') {
    clearAll();

  // Backspace → Delete last char
  } else if (key === 'Backspace') {
    deleteLast();

  // % → Percentage
  } else if (key === '%') {
    applyPercent();
  }
});

// ============================================================
// Initialise
// ============================================================

updateDisplay();
