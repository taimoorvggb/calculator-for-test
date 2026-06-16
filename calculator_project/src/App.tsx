import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { History, Moon, Sun, ToggleLeft, ToggleRight, HelpCircle } from 'lucide-react';
import { HistoryItem, CalcMode } from './types';
import { evaluateExpression } from './utils/mathParser';
import CalculatorButton from './components/CalculatorButton';
import ScientificKeypad from './components/ScientificKeypad';
import HistorySidebar from './components/HistorySidebar';
import KeyboardGuide from './components/KeyboardGuide';

export default function App() {
  // 1. Calculator State
  const [displayValue, setDisplayValue] = useState<string>('0');
  const [expression, setExpression] = useState<string>('');
  const [isResultComputed, setIsResultComputed] = useState<boolean>(false);
  const [angleMode, setAngleMode] = useState<'deg' | 'rad'>('deg');
  const [mode, setMode] = useState<CalcMode>('standard');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  // Read initial history from LocalStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('calc_history_items');
      if (stored) {
        // Handle parsing and standardizing Date objects
        const parsed = JSON.parse(stored) as HistoryItem[];
        setHistory(parsed);
      }
    } catch (e) {
      console.error('Failed to load history from storage:', e);
    }
  }, []);

  // Save history to LocalStorage helper
  const saveHistory = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    try {
      localStorage.setItem('calc_history_items', JSON.stringify(newHistory));
    } catch (e) {
      console.error('Failed to save history to storage:', e);
    }
  };

  // 2. Action Handlers

  // Clear All (AC)
  const handleClear = () => {
    setDisplayValue('0');
    setExpression('');
    setIsResultComputed(false);
  };

  // Number / Decimal input
  const handleNumber = (digit: string) => {
    if (isResultComputed) {
      if (digit === '.') {
        setDisplayValue('0.');
      } else {
        setDisplayValue(digit);
      }
      setIsResultComputed(false);
      return;
    }

    if (displayValue === '0' && digit !== '.') {
      setDisplayValue(digit);
    } else {
      // Prevent multiple decimals in the active input
      if (digit === '.' && displayValue.includes('.')) return;
      // Max display digits restraint to prevent overflow clipping
      if (displayValue.length >= 15) return;
      setDisplayValue(displayValue + digit);
    }
  };

  // Backspace key
  const handleBackspace = () => {
    if (isResultComputed) {
      handleClear();
      return;
    }

    if (displayValue.length > 1) {
      setDisplayValue(displayValue.substring(0, displayValue.length - 1));
    } else {
      setDisplayValue('0');
    }
  };

  // Add operators (+, -, *, / -> maps to visual +, -, ×, ÷)
  const handleOperator = (op: string) => {
    // Normalizing characters for safe display vs parsing
    const visualOp = op === '*' ? '×' : op === '/' ? '÷' : op;

    if (isResultComputed) {
      // Chaining previous calculated result
      setExpression(`${displayValue} ${visualOp} `);
      setDisplayValue('');
      setIsResultComputed(false);
      return;
    }

    // If display is not empty, flush it into the expression with operator
    if (displayValue !== '' && displayValue !== '0') {
      setExpression(expression + displayValue + ` ${visualOp} `);
      setDisplayValue('');
    } else if (expression !== '') {
      // Check if expression ends with an operator to replace it
      const trimmed = expression.trim();
      const lastChar = trimmed[trimmed.length - 1];
      if (['+', '-', '×', '÷', '^'].includes(lastChar)) {
        // Replace operator
        const replaced = trimmed.substring(0, trimmed.length - 1) + visualOp + ' ';
        setExpression(replaced);
      } else {
        setExpression(expression + ` ${visualOp} `);
      }
    } else {
      // Fallback: use 0 as the first operand
      setExpression(`0 ${visualOp} `);
      setDisplayValue('');
    }
  };

  // Percentage % key
  const handlePercent = () => {
    if (displayValue === 'Error' || displayValue === '∞' || displayValue === '-∞') return;
    
    const value = parseFloat(displayValue);
    if (!isNaN(value)) {
      const resultValue = value / 100;
      // Convert to a clean display string avoiding float precision issues
      setDisplayValue(Number(resultValue.toFixed(10)).toString());
    }
  };

  // Toggle Plus / Minus (sign toggle)
  const handleSignToggle = () => {
    if (displayValue === '0' || displayValue === 'Error') return;

    if (displayValue.startsWith('-')) {
      setDisplayValue(displayValue.substring(1));
    } else {
      setDisplayValue('-' + displayValue);
    }
  };

  // Scientific special keys (sin(, cos(, tan(, sqrt(, etc.)
  const handleSpecialAction = (action: string) => {
    if (isResultComputed) {
      // Start fresh expression with the function if it's functional, or chain if operator
      if (action === '^') {
        setExpression(`${displayValue} ^ `);
        setDisplayValue('');
        setIsResultComputed(false);
      } else {
        setExpression(action);
        setDisplayValue('');
        setIsResultComputed(false);
      }
      return;
    }

    // Direct constant placement
    if (action === 'π' || action === 'e') {
      setDisplayValue(action);
      return;
    }

    // Handling trigonometric functions, square roots or fractions
    if (action.endsWith('(')) {
      // Implicit multiplication when active: e.g. 5 sin(30) -> 5 * sin(30)
      if (displayValue !== '' && displayValue !== '0') {
        setExpression(expression + displayValue + ' * ' + action);
      } else {
        setExpression(expression + action);
      }
      setDisplayValue('');
    } else if (action === '(') {
      if (displayValue !== '' && displayValue !== '0') {
        setExpression(expression + displayValue + ' * (');
      } else {
        setExpression(expression + '(');
      }
      setDisplayValue('');
    } else if (action === ')') {
      // Append current value and closed brackets
      setExpression(expression + (displayValue !== '0' ? displayValue : '') + ')');
      setDisplayValue('');
    } else if (action === '^') {
      // Exponent power operator
      if (displayValue !== '') {
        setExpression(expression + displayValue + ' ^ ');
        setDisplayValue('');
      } else if (expression !== '') {
        setExpression(expression + ' ^ ');
      }
    }
  };

  // Evaluate final result
  const handleEvaluate = () => {
    let fullExpr = expression;

    // Append display value if active, avoiding trailing lone 0s or empty buffers
    if (displayValue !== '' && displayValue !== '0') {
      fullExpr += displayValue;
    }

    // Clean up empty expressions
    if (fullExpr.trim() === '') return;

    // Auto-balance parentheses: Count open '(' vs closed ')' and append missing matching parenthesis
    const openCount = (fullExpr.match(/\(/g) || []).length;
    const closedCount = (fullExpr.match(/\)/g) || []).length;
    if (openCount > closedCount) {
      fullExpr += ')'.repeat(openCount - closedCount);
    }

    // Trim trailing mathematical operators with nothing after them
    let parsedExpr = fullExpr.trim();
    const lastChar = parsedExpr[parsedExpr.length - 1];
    if (['+', '-', '×', '÷', '^', '*', '/'].includes(lastChar)) {
      parsedExpr = parsedExpr.substring(0, parsedExpr.length - 1).trim();
    }

    if (parsedExpr === '') return;

    // Evaluate
    const result = evaluateExpression(parsedExpr, angleMode);

    if (result !== 'Error') {
      // Store record to calculation history
      const record: HistoryItem = {
        id: Date.now().toString() + '-' + Math.floor(Math.random() * 1000),
        expression: fullExpr,
        result: result,
        timestamp: new Date(),
      };
      saveHistory([record, ...history].slice(0, 50)); // Keep top 50 records
    }

    // Update screen display
    setDisplayValue(result);
    setExpression('');
    setIsResultComputed(true);
  };

  // Handle items selected in the calculation history sidebar
  const handleSelectHistoryItem = (item: HistoryItem, type: 'expression' | 'result') => {
    if (type === 'expression') {
      // Restore previous equation for further review/tweak
      setExpression(item.expression + ' ');
      setDisplayValue('');
      setIsResultComputed(false);
    } else {
      // Load raw result value
      setDisplayValue(item.result);
      setIsResultComputed(true);
    }
    setIsHistoryOpen(false);
  };

  const handleClearHistory = () => {
    saveHistory([]);
  };

  // 3. Hardware Keyboard Listener Setup
  // Use stateRef to reference fresh state values inside the window event listener beautifully
  const stateRef = useRef({ displayValue, expression, isResultComputed });
  useEffect(() => {
    stateRef.current = { displayValue, expression, isResultComputed };
  }, [displayValue, expression, isResultComputed]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid firing calculator triggers if user is inside general inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key;
      const state = stateRef.current;

      if (/[0-9]/.test(key)) {
        e.preventDefault();
        handleNumber(key);
      } else if (key === '.') {
        e.preventDefault();
        handleNumber('.');
      } else if (key === '+') {
        e.preventDefault();
        handleOperator('+');
      } else if (key === '-') {
        e.preventDefault();
        handleOperator('-');
      } else if (key === '*') {
        e.preventDefault();
        handleOperator('*');
      } else if (key === '/') {
        e.preventDefault();
        handleOperator('/');
      } else if (key === '%') {
        e.preventDefault();
        handlePercent();
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleEvaluate();
      } else if (key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (key === 'Escape' || key === 'c' || key === 'C') {
        e.preventDefault();
        handleClear();
      } else if (key === '^') {
        e.preventDefault();
        handleSpecialAction('^');
      } else if (key === '(') {
        e.preventDefault();
        handleSpecialAction('(');
      } else if (key === ')') {
        e.preventDefault();
        handleSpecialAction(')');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Responsive display value text sizing to prevent line wraps
  const getDisplayTextSize = (val: string) => {
    const len = val.length;
    if (len < 8) return 'text-5xl sm:text-6xl font-semibold tracking-tight';
    if (len < 12) return 'text-3xl sm:text-4xl font-medium tracking-tight';
    return 'text-2xl sm:text-3xl font-mono tracking-tight';
  };

  return (
    <div id="calculator-view-root" className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
      <div id="app-container" className="w-full max-w-sm sm:max-w-2xl flex flex-col items-center gap-6">
        
        {/* Humble Application Header */}
        <header id="app-header" className="w-full flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-slate-900 flex items-center justify-center text-white font-display font-black text-xs">
              C
            </div>
            <h1 className="font-display font-bold text-lg text-slate-800 tracking-tight">Calculator</h1>
          </div>
          
          <div className="flex items-center gap-1 bg-white border border-slate-200/60 p-1.5 rounded-full shadow-2xs">
            <button
              id="mode-std-btn"
              onClick={() => setMode('standard')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                mode === 'standard' 
                  ? 'bg-slate-900 text-white shadow-2xs' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Standard
            </button>
            <button
              id="mode-sci-btn"
              onClick={() => setMode('scientific')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                mode === 'scientific' 
                  ? 'bg-slate-900 text-white shadow-2xs' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Scientific
            </button>
          </div>
        </header>

        {/* Core Hardware-Style Calculator Card */}
        <main
          id="calculator-main-card"
          className="w-full bg-slate-900 text-white rounded-3xl p-5 sm:p-7 shadow-2xl border border-slate-800 flex flex-col space-y-5 overflow-hidden ring-4 ring-slate-250"
        >
          {/* Controls Bar inside screen */}
          <div id="calculator-inner-controls" className="flex items-center justify-between">
            {/* Degree vs Radian selector available only for scientific operations */}
            <div className="flex items-center gap-1.5">
              {mode === 'scientific' ? (
                <div id="angle-mode-badge" className="flex items-center bg-slate-800 border border-slate-750 p-1 rounded-lg">
                  <button
                    id="angle-deg-btn"
                    onClick={() => setAngleMode('deg')}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase transition ${
                      angleMode === 'deg' ? 'bg-amber-500 text-white' : 'text-slate-400'
                    }`}
                  >
                    Deg
                  </button>
                  <button
                    id="angle-rad-btn"
                    onClick={() => setAngleMode('rad')}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase transition ${
                      angleMode === 'rad' ? 'bg-indigo-500 text-white' : 'text-slate-400'
                    }`}
                  >
                    Rad
                  </button>
                </div>
              ) : (
                <div className="text-xs text-slate-500 font-mono tracking-wider">STANDARD</div>
              )}
            </div>

            {/* History Trigger */}
            <button
              id="toggle-history-sidebar-btn"
              onClick={() => setIsHistoryOpen(true)}
              className="p-2 bg-slate-800 hover:bg-slate-700/80 rounded-xl text-slate-300 hover:text-white transition-colors flex items-center justify-center gap-1.5"
              title="View History log"
            >
              <History className="w-4 h-4" />
              {history.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-500 block animate-pulse" />
              )}
            </button>
          </div>

          {/* Calculator Screen Panel */}
          <div
            id="calculator-lcd-screen"
            className="bg-slate-950/80 rounded-2xl p-4 sm:p-5 flex flex-col justify-end items-end h-28 sm:h-36 border border-slate-850 shadow-inner overflow-hidden select-text relative"
          >
            {/* Expression builder row */}
            <div
              id="screen-expression"
              className="font-mono text-sm sm:text-base text-slate-400 text-right pr-1 max-w-full truncate break-all h-6 mb-1"
            >
              {expression || '\u00A0'}
            </div>

            {/* Main display input/total row */}
            <div
              id="screen-main-display"
              className={`text-right pr-1 select-all select-none truncate break-all max-w-full ${getDisplayTextSize(
                displayValue || '0'
              )}`}
            >
              {displayValue || '0'}
            </div>
          </div>

          {/* Keypad Container layout */}
          <div
            id="keypads-layout-wrapper"
            className={`grid gap-5 transition-all duration-300 ${
              mode === 'scientific' ? 'grid-cols-1 md:grid-cols-12' : 'grid-cols-1'
            }`}
          >
            {/* Scientific keys keypad panel - renders expanded or hidden */}
            {mode === 'scientific' && (
              <motion.div
                id="scientific-keypad-panel"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="md:col-span-5 md:border-r md:border-slate-800 md:pr-4"
              >
                <div className="text-slate-500 font-display font-medium text-[11px] tracking-widest uppercase mb-2">
                  Scientific Operations
                </div>
                <ScientificKeypad onAction={handleSpecialAction} />
              </motion.div>
            )}

            {/* Standard mathematical operations keypad */}
            <div className={`${mode === 'scientific' ? 'md:col-span-7' : 'w-full'}`}>
              {mode === 'scientific' && (
                <div className="text-slate-500 font-display font-medium text-[11px] tracking-widest uppercase mb-2">
                  Standard Pad
                </div>
              )}
              <div id="standard-keypad-grid" className="grid grid-cols-4 gap-2.5 sm:gap-3">
                {/* Row 1 layout */}
                <CalculatorButton id="btn-clear" label="AC" onClick={handleClear} variant="action" />
                <CalculatorButton id="btn-plusminus" label="+/-" onClick={handleSignToggle} variant="action" />
                <CalculatorButton id="btn-percent" label="%" onClick={handlePercent} variant="action" />
                <CalculatorButton id="btn-div" label="÷" onClick={() => handleOperator('/')} variant="operator" />

                {/* Row 2 layout */}
                <CalculatorButton id="btn-7" label="7" onClick={() => handleNumber('7')} />
                <CalculatorButton id="btn-8" label="8" onClick={() => handleNumber('8')} />
                <CalculatorButton id="btn-9" label="9" onClick={() => handleNumber('9')} />
                <CalculatorButton id="btn-mul" label="×" onClick={() => handleOperator('*')} variant="operator" />

                {/* Row 3 layout */}
                <CalculatorButton id="btn-4" label="4" onClick={() => handleNumber('4')} />
                <CalculatorButton id="btn-5" label="5" onClick={() => handleNumber('5')} />
                <CalculatorButton id="btn-6" label="6" onClick={() => handleNumber('6')} />
                <CalculatorButton id="btn-sub" label="-" onClick={() => handleOperator('-')} variant="operator" />

                {/* Row 4 layout */}
                <CalculatorButton id="btn-1" label="1" onClick={() => handleNumber('1')} />
                <CalculatorButton id="btn-2" label="2" onClick={() => handleNumber('2')} />
                <CalculatorButton id="btn-3" label="3" onClick={() => handleNumber('3')} />
                <CalculatorButton id="btn-add" label="+" onClick={() => handleOperator('+')} variant="operator" />

                {/* Row 5 layout */}
                <CalculatorButton id="btn-0" label="0" onClick={() => handleNumber('0')} />
                <CalculatorButton id="btn-dot" label="." onClick={() => handleNumber('.')} />
                <CalculatorButton id="btn-back" label="⌫" onClick={handleBackspace} variant="action" />
                <CalculatorButton id="btn-equals" label="=" onClick={handleEvaluate} variant="equals" />
              </div>
            </div>
          </div>
        </main>

        {/* Footer Support Elements */}
        <footer id="app-footer" className="w-full flex justify-center py-2">
          <KeyboardGuide />
        </footer>
      </div>

      {/* Slide-out cabinet for calculation history logs */}
      <HistorySidebar
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onClear={handleClearHistory}
        onSelect={handleSelectHistoryItem}
      />
    </div>
  );
}
