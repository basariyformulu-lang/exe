export type Operator = '+' | '-' | '*' | '/';

export interface CalculatorState {
  display: string;
  expression: string;
  previousValue: number | null;
  operator: Operator | null;
  waitingForOperand: boolean;
  justEvaluated: boolean;
  lastOperator: Operator | null;
  lastOperand: number | null;
  error: string | null;
}

export const INITIAL_CALCULATOR_STATE: CalculatorState = {
  display: '0',
  expression: '',
  previousValue: null,
  operator: null,
  waitingForOperand: false,
  justEvaluated: false,
  lastOperator: null,
  lastOperand: null,
  error: null,
};

const MAX_INPUT_DIGITS = 15;

export function getOperatorSymbol(op: Operator): string {
  switch (op) {
    case '+':
      return '+';
    case '-':
      return '−';
    case '*':
      return '×';
    case '/':
      return '÷';
  }
}

export function formatNumber(num: number): string {
  if (!Number.isFinite(num)) {
    return 'Hata';
  }
  if (Object.is(num, -0) || num === 0) {
    return '0';
  }

  const abs = Math.abs(num);
  if (abs >= 1e15 || (abs > 0 && abs < 1e-10)) {
    return Number(num.toPrecision(10)).toString();
  }

  const cleaned = Number(num.toPrecision(12));
  return cleaned.toString();
}

export function formatDisplayString(raw: string): string {
  if (!raw || raw === 'Hata' || raw === 'Sıfıra bölünemez') {
    return raw;
  }
  if (raw.includes('e') || raw.includes('E')) {
    return raw;
  }

  const isNegative = raw.startsWith('-');
  const unsigned = isNegative ? raw.slice(1) : raw;
  const parts = unsigned.split('.');
  const intPart = parts[0];
  const decPart = parts[1];

  const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const sign = isNegative ? '-' : '';

  if (parts.length > 1) {
    return `${sign}${groupedInt}.${decPart}`;
  }
  return `${sign}${groupedInt}`;
}

function compute(left: number, right: number, op: Operator): { value: number | null; error: string | null } {
  switch (op) {
    case '+':
      return { value: left + right, error: null };
    case '-':
      return { value: left - right, error: null };
    case '*':
      return { value: left * right, error: null };
    case '/':
      if (right === 0) {
        return { value: null, error: 'Sıfıra bölünemez' };
      }
      return { value: left / right, error: null };
  }
}

export function inputDigit(state: CalculatorState, digit: string): CalculatorState {
  if (state.error) {
    return {
      ...INITIAL_CALCULATOR_STATE,
      display: digit,
    };
  }

  if (state.justEvaluated) {
    return {
      ...INITIAL_CALCULATOR_STATE,
      display: digit,
    };
  }

  if (state.waitingForOperand) {
    return {
      ...state,
      display: digit,
      waitingForOperand: false,
    };
  }

  const currentDigits = state.display.replace(/[-.]/g, '');
  if (currentDigits.length >= MAX_INPUT_DIGITS) {
    return state;
  }

  if (state.display === '0') {
    return {
      ...state,
      display: digit,
    };
  }

  if (state.display === '-0') {
    return {
      ...state,
      display: `-${digit}`,
    };
  }

  return {
    ...state,
    display: state.display + digit,
  };
}

export function inputDecimal(state: CalculatorState): CalculatorState {
  if (state.error) {
    return {
      ...INITIAL_CALCULATOR_STATE,
      display: '0.',
    };
  }

  if (state.justEvaluated) {
    return {
      ...INITIAL_CALCULATOR_STATE,
      display: '0.',
    };
  }

  if (state.waitingForOperand) {
    return {
      ...state,
      display: '0.',
      waitingForOperand: false,
    };
  }

  if (state.display.includes('.')) {
    return state;
  }

  return {
    ...state,
    display: `${state.display}.`,
  };
}

export function chooseOperator(state: CalculatorState, nextOp: Operator): CalculatorState {
  if (state.error) {
    return INITIAL_CALCULATOR_STATE;
  }

  const currentValue = parseFloat(state.display);
  const symbol = getOperatorSymbol(nextOp);

  if (state.operator && state.waitingForOperand && !state.justEvaluated) {
    return {
      ...state,
      operator: nextOp,
      expression: `${formatDisplayString(formatNumber(state.previousValue ?? currentValue))} ${symbol}`,
    };
  }

  if (state.previousValue !== null && state.operator && !state.waitingForOperand && !state.justEvaluated) {
    const result = compute(state.previousValue, currentValue, state.operator);
    if (result.error || result.value === null) {
      return {
        ...INITIAL_CALCULATOR_STATE,
        display: result.error ?? 'Hata',
        expression: `${formatDisplayString(formatNumber(state.previousValue))} ${getOperatorSymbol(state.operator)} ${formatDisplayString(state.display)}`,
        error: result.error ?? 'Hata',
      };
    }

    const formatted = formatNumber(result.value);
    return {
      ...state,
      display: formatted,
      previousValue: result.value,
      operator: nextOp,
      expression: `${formatDisplayString(formatted)} ${symbol}`,
      waitingForOperand: true,
      justEvaluated: false,
    };
  }

  const cleanCurrent = formatNumber(currentValue);
  return {
    ...state,
    display: cleanCurrent,
    previousValue: currentValue,
    operator: nextOp,
    expression: `${formatDisplayString(cleanCurrent)} ${symbol}`,
    waitingForOperand: true,
    justEvaluated: false,
  };
}

export function evaluate(state: CalculatorState): CalculatorState {
  if (state.error) {
    return INITIAL_CALCULATOR_STATE;
  }

  const currentValue = parseFloat(state.display);

  if (state.operator !== null && state.previousValue !== null) {
    const rightOperand = state.waitingForOperand ? state.previousValue : currentValue;
    const result = compute(state.previousValue, rightOperand, state.operator);

    if (result.error || result.value === null) {
      return {
        ...INITIAL_CALCULATOR_STATE,
        display: result.error ?? 'Hata',
        expression: `${formatDisplayString(formatNumber(state.previousValue))} ${getOperatorSymbol(state.operator)} ${formatDisplayString(formatNumber(rightOperand))} =`,
        error: result.error ?? 'Hata',
      };
    }

    const formattedResult = formatNumber(result.value);
    const expr = `${formatDisplayString(formatNumber(state.previousValue))} ${getOperatorSymbol(state.operator)} ${formatDisplayString(formatNumber(rightOperand))} =`;

    return {
      display: formattedResult,
      expression: expr,
      previousValue: result.value,
      operator: null,
      waitingForOperand: false,
      justEvaluated: true,
      lastOperator: state.operator,
      lastOperand: rightOperand,
      error: null,
    };
  }

  if (state.justEvaluated && state.lastOperator !== null && state.lastOperand !== null) {
    const result = compute(currentValue, state.lastOperand, state.lastOperator);

    if (result.error || result.value === null) {
      return {
        ...INITIAL_CALCULATOR_STATE,
        display: result.error ?? 'Hata',
        expression: `${formatDisplayString(formatNumber(currentValue))} ${getOperatorSymbol(state.lastOperator)} ${formatDisplayString(formatNumber(state.lastOperand))} =`,
        error: result.error ?? 'Hata',
      };
    }

    const formattedResult = formatNumber(result.value);
    const expr = `${formatDisplayString(formatNumber(currentValue))} ${getOperatorSymbol(state.lastOperator)} ${formatDisplayString(formatNumber(state.lastOperand))} =`;

    return {
      ...state,
      display: formattedResult,
      expression: expr,
      previousValue: result.value,
      justEvaluated: true,
    };
  }

  const cleanCurrent = formatNumber(currentValue);
  return {
    ...state,
    display: cleanCurrent,
    expression: `${formatDisplayString(cleanCurrent)} =`,
    justEvaluated: true,
  };
}

export function clearAll(): CalculatorState {
  return { ...INITIAL_CALCULATOR_STATE };
}

export function clearEntry(state: CalculatorState): CalculatorState {
  if (state.error || state.justEvaluated) {
    return { ...INITIAL_CALCULATOR_STATE };
  }
  return {
    ...state,
    display: '0',
    waitingForOperand: false,
  };
}

export function backspace(state: CalculatorState): CalculatorState {
  if (state.error) {
    return { ...INITIAL_CALCULATOR_STATE };
  }

  if (state.justEvaluated) {
    return {
      ...state,
      expression: '',
      justEvaluated: false,
    };
  }

  if (state.waitingForOperand) {
    return state;
  }

  if (state.display.length <= 1 || (state.display.length === 2 && state.display.startsWith('-'))) {
    return {
      ...state,
      display: '0',
    };
  }

  return {
    ...state,
    display: state.display.slice(0, -1),
  };
}

export function toggleSign(state: CalculatorState): CalculatorState {
  if (state.error) {
    return state;
  }

  if (state.display === '0' || state.display === '0.') {
    return state;
  }

  if (state.display.startsWith('-')) {
    return {
      ...state,
      display: state.display.slice(1),
    };
  }

  return {
    ...state,
    display: `-${state.display}`,
  };
}
