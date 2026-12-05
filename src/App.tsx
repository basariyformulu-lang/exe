import { useCallback, useEffect, useState } from 'react';
import { Delete, Minus, Moon, RotateCcw, Sun, X } from 'lucide-react';
import {
  backspace,
  CalculatorState,
  chooseOperator,
  clearAll,
  clearEntry,
  evaluate,
  formatDisplayString,
  INITIAL_CALCULATOR_STATE,
  inputDecimal,
  inputDigit,
  Operator,
  toggleSign,
} from './calculatorEngine';

type ButtonVariant = 'number' | 'utility' | 'operator' | 'equals';

interface CalcButtonDef {
  id: string;
  label: string;
  ariaLabel: string;
  variant: ButtonVariant;
  keyHint?: string[];
  action: (state: CalculatorState) => CalculatorState;
  activeOperator?: Operator;
}

const BUTTONS: CalcButtonDef[] = [
  {
    id: 'ce',
    label: 'CE',
    ariaLabel: 'Girişi Temizle',
    variant: 'utility',
    keyHint: ['Delete'],
    action: clearEntry,
  },
  {
    id: 'c',
    label: 'C',
    ariaLabel: 'Tümünü Temizle',
    variant: 'utility',
    keyHint: ['Escape', 'c', 'C'],
    action: clearAll,
  },
  {
    id: 'backspace',
    label: '⌫',
    ariaLabel: 'Geri Sil',
    variant: 'utility',
    keyHint: ['Backspace'],
    action: backspace,
  },
  {
    id: 'divide',
    label: '÷',
    ariaLabel: 'Böl',
    variant: 'operator',
    keyHint: ['/'],
    activeOperator: '/',
    action: (s) => chooseOperator(s, '/'),
  },
  {
    id: '7',
    label: '7',
    ariaLabel: 'Yedi',
    variant: 'number',
    keyHint: ['7'],
    action: (s) => inputDigit(s, '7'),
  },
  {
    id: '8',
    label: '8',
    ariaLabel: 'Sekiz',
    variant: 'number',
    keyHint: ['8'],
    action: (s) => inputDigit(s, '8'),
  },
  {
    id: '9',
    label: '9',
    ariaLabel: 'Dokuz',
    variant: 'number',
    keyHint: ['9'],
    action: (s) => inputDigit(s, '9'),
  },
  {
    id: 'multiply',
    label: '×',
    ariaLabel: 'Çarp',
    variant: 'operator',
    keyHint: ['*'],
    activeOperator: '*',
    action: (s) => chooseOperator(s, '*'),
  },
  {
    id: '4',
    label: '4',
    ariaLabel: 'Dört',
    variant: 'number',
    keyHint: ['4'],
    action: (s) => inputDigit(s, '4'),
  },
  {
    id: '5',
    label: '5',
    ariaLabel: 'Beş',
    variant: 'number',
    keyHint: ['5'],
    action: (s) => inputDigit(s, '5'),
  },
  {
    id: '6',
    label: '6',
    ariaLabel: 'Altı',
    variant: 'number',
    keyHint: ['6'],
    action: (s) => inputDigit(s, '6'),
  },
  {
    id: 'subtract',
    label: '−',
    ariaLabel: 'Çıkar',
    variant: 'operator',
    keyHint: ['-'],
    activeOperator: '-',
    action: (s) => chooseOperator(s, '-'),
  },
  {
    id: '1',
    label: '1',
    ariaLabel: 'Bir',
    variant: 'number',
    keyHint: ['1'],
    action: (s) => inputDigit(s, '1'),
  },
  {
    id: '2',
    label: '2',
    ariaLabel: 'İki',
    variant: 'number',
    keyHint: ['2'],
    action: (s) => inputDigit(s, '2'),
  },
  {
    id: '3',
    label: '3',
    ariaLabel: 'Üç',
    variant: 'number',
    keyHint: ['3'],
    action: (s) => inputDigit(s, '3'),
  },
  {
    id: 'add',
    label: '+',
    ariaLabel: 'Topla',
    variant: 'operator',
    keyHint: ['+'],
    activeOperator: '+',
    action: (s) => chooseOperator(s, '+'),
  },
  {
    id: 'negate',
    label: '±',
    ariaLabel: 'İşaret Değiştir',
    variant: 'number',
    keyHint: ['F9'],
    action: toggleSign,
  },
  {
    id: '0',
    label: '0',
    ariaLabel: 'Sıfır',
    variant: 'number',
    keyHint: ['0'],
    action: (s) => inputDigit(s, '0'),
  },
  {
    id: 'decimal',
    label: '.',
    ariaLabel: 'Ondalık Nokta',
    variant: 'number',
    keyHint: ['.', ','],
    action: inputDecimal,
  },
  {
    id: 'equals',
    label: '=',
    ariaLabel: 'Eşittir',
    variant: 'equals',
    keyHint: ['Enter', '='],
    action: evaluate,
  },
];

function getDisplayFontSizeClass(text: string): string {
  if (text === 'Sıfıra bölünemez') {
    return 'text-[1.5rem]';
  }
  const len = text.replace(/\s/g, '').length;
  if (len <= 9) return 'text-[2.625rem]';
  if (len <= 12) return 'text-[2.125rem]';
  if (len <= 15) return 'text-[1.75rem]';
  return 'text-[1.45rem]';
}

export default function App() {
  const [calc, setCalc] = useState<CalculatorState>(INITIAL_CALCULATOR_STATE);
  const [isDark, setIsDark] = useState<boolean>(false);
  const [pressedId, setPressedId] = useState<string | null>(null);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const triggerButton = useCallback((btn: CalcButtonDef) => {
    setCalc((prev) => btn.action(prev));
    setPressedId(btn.id);
    window.setTimeout(() => {
      setPressedId((current) => (current === btn.id ? null : current));
    }, 110);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isMinimized) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key;
      const matched = BUTTONS.find((btn) => btn.keyHint?.includes(key));
      if (matched) {
        e.preventDefault();
        triggerButton(matched);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMinimized, triggerButton]);

  const formattedDisplay = formatDisplayString(calc.display);
  const fontSizeClass = getDisplayFontSizeClass(formattedDisplay);

  const getButtonClasses = (btn: CalcButtonDef): string => {
    const isPressed = pressedId === btn.id;
    const isActiveOp =
      btn.activeOperator !== undefined &&
      calc.operator === btn.activeOperator &&
      calc.waitingForOperand &&
      !calc.justEvaluated;

    const base =
      'relative flex items-center justify-center h-[58px] rounded-lg text-lg font-medium select-none transition-all duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0] dark:focus-visible:ring-sky-400';
    const scale = isPressed ? 'scale-[0.96]' : 'active:scale-[0.96]';

    if (btn.variant === 'equals') {
      return `${base} ${scale} bg-[#0067C0] hover:bg-[#005A9E] active:bg-[#004E8C] text-white font-semibold shadow-sm ${
        isPressed ? 'bg-[#004E8C]' : ''
      }`;
    }

    if (btn.variant === 'operator') {
      if (isActiveOp) {
        return `${base} ${scale} bg-sky-100 text-[#005A9E] border border-sky-400/70 dark:bg-sky-900/50 dark:text-sky-300 dark:border-sky-500/60 font-semibold`;
      }
      return `${base} ${scale} bg-[#E9EDF3] hover:bg-[#DFE5EE] text-[#005A9E] border border-slate-200/90 dark:bg-[#1B222E] dark:hover:bg-[#232C3B] dark:text-sky-400 dark:border-slate-700/70 text-[21px] ${
        isPressed ? 'bg-[#D6DFEC] dark:bg-[#293446]' : ''
      }`;
    }

    if (btn.variant === 'utility') {
      return `${base} ${scale} bg-[#E9EDF3] hover:bg-[#DFE5EE] text-slate-700 border border-slate-200/90 dark:bg-[#1B222E] dark:hover:bg-[#232C3B] dark:text-slate-200 dark:border-slate-700/70 text-[15px] font-semibold ${
        isPressed ? 'bg-[#D6DFEC] dark:bg-[#293446]' : ''
      }`;
    }

    return `${base} ${scale} bg-white hover:bg-slate-50 text-slate-900 border border-slate-200/90 shadow-[0_1px_1px_rgba(15,23,42,0.03)] dark:bg-[#232A36] dark:hover:bg-[#2B3342] dark:text-slate-100 dark:border-slate-700/70 text-[19px] font-medium ${
      isPressed ? 'bg-slate-100 dark:bg-[#313B4C]' : ''
    }`;
  };

  return (
    <main className="min-h-screen w-full bg-[#ECEFF4] dark:bg-[#0E131B] text-slate-900 dark:text-slate-100 flex flex-col items-center justify-center p-6 transition-colors duration-200">
      {isMinimized ? (
        <div className="w-[344px] bg-[#F6F8FB] dark:bg-[#161B24] border border-slate-300/80 dark:border-slate-700/80 rounded-xl shadow-[0_18px_40px_-12px_rgba(15,23,42,0.2)] p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-md bg-[#0067C0] text-white flex items-center justify-center text-xs font-bold">
              =
            </span>
            <span className="text-sm font-semibold">Hesap Makinesi</span>
          </div>
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#0067C0] hover:bg-[#005A9E] text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Geri Yükle
          </button>
        </div>
      ) : (
        <section
          aria-label="Windows Hesap Makinesi"
          className="w-[344px] bg-[#F5F7FA] dark:bg-[#151A23] border border-slate-300/85 dark:border-slate-700/80 rounded-xl shadow-[0_22px_54px_-14px_rgba(15,23,42,0.22)] dark:shadow-[0_22px_54px_-14px_rgba(0,0,0,0.65)] overflow-hidden select-none"
        >
          {/* Windows Desktop Custom Titlebar */}
          <header className="h-10 px-3 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/90">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-5 h-5 rounded-[5px] bg-[#0067C0] text-white flex items-center justify-center text-[11px] font-bold leading-none"
              >
                =
              </span>
              <h1 className="text-[13px] font-semibold tracking-tight text-slate-800 dark:text-slate-100 whitespace-nowrap">
                Hesap Makinesi
              </h1>
            </div>

            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => setIsDark((d) => !d)}
                aria-label={isDark ? 'Açık temaya geç' : 'Koyu temaya geç'}
                title={isDark ? 'Açık Tema' : 'Koyu Tema'}
                className="w-8 h-7 rounded-md flex items-center justify-center text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors cursor-pointer"
              >
                {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setIsMinimized(true)}
                aria-label="Simge durumuna küçült"
                title="Küçült"
                className="w-8 h-7 rounded-md flex items-center justify-center text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setCalc(clearAll())}
                aria-label="Sıfırla"
                title="Sıfırla"
                className="w-8 h-7 rounded-md flex items-center justify-center text-slate-600 hover:bg-red-600 hover:text-white dark:text-slate-400 dark:hover:bg-red-600 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </header>

          {/* Numeric Display */}
          <div className="px-4 pt-5 pb-4 text-right">
            <div
              aria-live="polite"
              className="h-6 text-[13px] font-calc-mono text-slate-500 dark:text-slate-400 truncate"
            >
              {calc.expression || '\u00A0'}
            </div>
            <div
              data-testid="calculator-display"
              className={`mt-1 min-h-[54px] flex items-end justify-end font-calc-mono font-semibold leading-none tracking-tight ${
                calc.error ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-slate-50'
              } ${fontSizeClass} overflow-hidden whitespace-nowrap`}
            >
              {formattedDisplay}
            </div>
          </div>

          {/* 4x5 Keypad Grid */}
          <div className="px-3 pb-3 grid grid-cols-4 gap-2" role="group" aria-label="Sayısal tuş takımı ve işlemler">
            {BUTTONS.map((btn) => (
              <button
                key={btn.id}
                type="button"
                aria-label={btn.ariaLabel}
                onClick={() => triggerButton(btn)}
                className={getButtonClasses(btn)}
              >
                {btn.id === 'backspace' ? <Delete className="w-[18px] h-[18px]" strokeWidth={2} /> : btn.label}
              </button>
            ))}
          </div>
        </section>
      )}

      <p className="mt-5 text-xs text-slate-500 dark:text-slate-400 text-center">
        Klavye desteği: 0–9 · + − * / · Enter (=) · Backspace · Esc (C)
      </p>
    </main>
  );
}
