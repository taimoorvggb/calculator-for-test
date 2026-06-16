import { Keyboard, X } from 'lucide-react';
import { useState } from 'react';

export default function KeyboardGuide() {
  const [isOpen, setIsOpen] = useState(false);

  // List of standard keyboard mappings
  const shortcuts = [
    { key: '0 - 9', desc: 'Numbers' },
    { key: '.', desc: 'Decimal point' },
    { key: '+ - * /', desc: 'Add / Sub / Mul / Div' },
    { key: 'Enter or =', desc: 'Calculate result' },
    { key: 'Backspace', desc: 'Delete last character' },
    { key: 'Esc or C', desc: 'Clear (AC)' },
    { key: '%', desc: 'Percentage' },
    { key: '^', desc: 'Power / Exponent (Scientific)' },
  ];

  return (
    <div id="keyboard-guide-root" className="relative flex flex-col items-center">
      {!isOpen ? (
        <button
          id="toggle-keyboard-guide-btn"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-1.5 py-1.5 px-3 rounded-full hover:bg-slate-100/80 text-xs text-slate-500 hover:text-slate-700 transition"
        >
          <Keyboard className="w-3.5 h-3.5" />
          <span>Keyboard Shortcuts</span>
        </button>
      ) : (
        <div id="keyboard-guide-panel" className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 w-full max-w-sm shadow-xs relative">
          <button
            id="close-keyboard-guide-btn"
            onClick={() => setIsOpen(false)}
            className="absolute top-3 right-3 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 transition"
            aria-label="Close shortcuts guide"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-1.5 mb-3 text-slate-700">
            <Keyboard className="w-4 h-4 text-slate-500" />
            <h4 className="font-display font-semibold text-xs tracking-tight">Desktop Keyboard Controls</h4>
          </div>

          <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-left">
            {shortcuts.map((sc, i) => (
              <div id={`shortcut-${i}`} key={i} className="flex flex-col">
                <span className="text-[10px] uppercase tracking-wider font-mono text-slate-400">
                  {sc.desc}
                </span>
                <span className="font-mono text-xs font-semibold text-slate-800 bg-white border border-slate-150 px-1.5 py-0.5 rounded-md inline-block w-fit mt-0.5 shadow-3xs">
                  {sc.key}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
