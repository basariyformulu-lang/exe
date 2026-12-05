import React, { useCallback, useEffect, useState } from 'react';
import {
  backspace,
  chooseOperator,
  clearAll,
  clearEntry,
  evaluate,
  formatDisplayString,
  INITIAL_CALCULATOR_STATE,
  inputDecimal,
  inputDigit,
  toggleSign
} from './calculatorEngine';

const BUTTONS = [
  {
    id: 'ce',
    label: 'CE',
    ariaLabel: 'Girişi Temizle',
    variant: 'utility',
    keyHint: ['Delete'],
    action: clearEntry
  },
  {
    id: 'c',
    label: 'C',
    ariaLabel: 'Tümünü Temizle',
    variant: 'utility',
    keyHint: ['Escape', 'c', 'C'],
    action: clearAll
  },
  {
    id: 'backspace',
    label: '⌫',
    ariaLabel: 'Geri Sil',
    variant: 'utility',
    keyHint: ['Backspace'],
    action: backspace
  },
  {
    id: 'divide',
    label: '÷',
    ariaLabel: 'Böl',
    variant: 'operator',
    keyHint: ['/'],
    activeOperator: '/',
    action: (s) => chooseOperator(s, '/')
  },
  {
    id: '7',
    label: '7',
    ariaLabel: 'Yedi',
    variant: 'number',
    keyHint: ['7'],
    action: (s) => inputDigit(s, '7')
  },
  {
    id: '8',
    label: '8',
    ariaLabel: 'Sekiz',
    variant: 'number',
    keyHint: ['8'],
    action: (s) => inputDigit(s, '8')
  },
  {
    id: '9',
    label: '9',
    ariaLabel: 'Dokuz',
    variant: 'number',
    keyHint: ['9'],
    action: (s) => inputDigit(s, '9')
  },
  {
    id: 'multiply',
    label: '×',
    ariaLabel: 'Çarp',
    variant: 'operator',
    keyHint: ['*'],
    activeOperator: '*',
    action: (s) => chooseOperator(s, '*')
  },
  {
    id: '4',
    label: '4',
    ariaLabel: 'Dört',
    variant: 'number',
    keyHint: ['4'],
    action: (s) => inputDigit(s, '4')
  },
  {
    id: '5',
    label: '5',
    ariaLabel: 'Beş',
    variant: 'number',
    keyHint: ['5'],
    action: (s) => inputDigit(s, '5')
  },
  {
    id: '6',
    label: '6',
    ariaLabel: 'Altı',
    variant: 'number',
    keyHint: ['6'],
    action: (s) => inputDigit(s, '6')
  },
  {
    id: 'subtract',
    label: '−',
    ariaLabel: 'Çıkar',
    variant: 'operator',
    keyHint: ['-'],
    activeOperator: '-',
    action: (s) => chooseOperator(s, '-')
  },
  {
    id: '1',
    label: '1',
    ariaLabel: 'Bir',
    variant: 'number',
    keyHint: ['1'],
    action: (s) => inputDigit(s, '1')
  },
  {
    id: '2',
    label: '2',
    ariaLabel: 'İki',
    variant: 'number',
    keyHint: ['2'],
    action: (s) => inputDigit(s, '2')
  },
  {
    id: '3',
    label: '3',
    ariaLabel: 'Üç',
    variant: 'number',
    keyHint: ['3'],
    action: (s) => inputDigit(s, '3')
  },
  {
    id: 'add',
    label: '+',
    ariaLabel: 'Topla',
    variant: 'operator',
    keyHint: ['+'],
    activeOperator: '+',
    action: (s) => chooseOperator(s, '+')
  },
  {
    id: 'negate',
    label: '±',
    ariaLabel: 'İşaret Değiştir',
    variant: 'number',
    keyHint: ['F9'],
    action: toggleSign
  },
  {
    id: '0',
    label: '0',
    ariaLabel: 'Sıfır',
    variant: 'number',
    keyHint: ['0'],
    action: (s) => inputDigit(s, '0')
  },
  {
    id: 'decimal',
    label: '.',
    ariaLabel: 'Ondalık Nokta',
    variant: 'number',
    keyHint: ['.', ','],
    action: inputDecimal
  },
  {
    id: 'equals',
    label: '=',
    ariaLabel: 'Eşittir',
    variant: 'equals',
    keyHint: ['Enter', '='],
    action: evaluate
  }
];

function getDisplayFontSize(text) {
  if (text === 'Sıfıra bölünemez') {
    return '24px';
  }
  const len = text.replace(/\s/g, '').length;
  if (len <= 9) return '42px';
  if (len <= 12) return '34px';
  if (len <= 15) return '28px';
  return '23px';
}

export default function App() {
  const [calc, setCalc] = useState(INITIAL_CALCULATOR_STATE);
  const [isDark, setIsDark] = useState(false);
  const [pressedId, setPressedId] = useState(null);

  const triggerButton = useCallback((btn) => {
    setCalc((prev) => btn.action(prev));
    setPressedId(btn.id);
    window.setTimeout(() => {
      setPressedId((current) => (current === btn.id ? null : current));
    }, 110);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const matched = BUTTONS.find((btn) => btn.keyHint && btn.keyHint.includes(e.key));
      if (matched) {
        e.preventDefault();
        triggerButton(matched);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerButton]);

  const formattedDisplay = formatDisplayString(calc.display);

  const handleMinimize = () => {
    if (window.electronAPI && window.electronAPI.minimize) {
      window.electronAPI.minimize();
    }
  };

  const handleClose = () => {
    if (window.electronAPI && window.electronAPI.close) {
      window.electronAPI.close();
    }
  };

  return (
    <div className={`calc-window${isDark ? ' dark' : ''}`}>
      <header className="titlebar">
        <div className="titlebar-brand">
          <span className="titlebar-logo" aria-hidden="true">
            =
          </span>
          <span className="titlebar-title">Hesap Makinesi</span>
        </div>

        <div className="titlebar-controls">
          <button
            type="button"
            className="title-btn"
            onClick={() => setIsDark((d) => !d)}
            aria-label={isDark ? 'Açık temaya geç' : 'Koyu temaya geç'}
            title={isDark ? 'Açık Tema' : 'Koyu Tema'}
          >
            {isDark ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="title-btn"
            onClick={handleMinimize}
            aria-label="Küçült"
            title="Küçült"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>

          <button
            type="button"
            className="title-btn close"
            onClick={handleClose}
            aria-label="Kapat"
            title="Kapat"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </header>

      <div className="display-panel">
        <div className="expression-line" aria-live="polite">
          {calc.expression || '\u00A0'}
        </div>
        <div
          className={`result-line${calc.error ? ' error' : ''}`}
          style={{ fontSize: getDisplayFontSize(formattedDisplay) }}
        >
          {formattedDisplay}
        </div>
      </div>

      <div className="keypad" role="group" aria-label="Sayısal tuş takımı ve işlemler">
        {BUTTONS.map((btn) => {
          const isPressed = pressedId === btn.id;
          const isActiveOp =
            btn.activeOperator !== undefined &&
            calc.operator === btn.activeOperator &&
            calc.waitingForOperand &&
            !calc.justEvaluated;

          const classes = [
            'calc-btn',
            btn.variant,
            isPressed ? 'pressed' : '',
            isActiveOp ? 'active-op' : ''
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={btn.id}
              type="button"
              aria-label={btn.ariaLabel}
              className={classes}
              onClick={() => triggerButton(btn)}
            >
              {btn.id === 'backspace' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
                  <line x1="18" y1="9" x2="12" y2="15" />
                  <line x1="12" y1="9" x2="18" y2="15" />
                </svg>
              ) : (
                btn.label
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
