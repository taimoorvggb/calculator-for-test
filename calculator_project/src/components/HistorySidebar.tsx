import { motion, AnimatePresence } from 'motion/react';
import { Trash2, X, Clock, CornerDownLeft, Eye } from 'lucide-react';
import { HistoryItem } from '../types';

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onClear: () => void;
  onSelect: (item: HistoryItem, type: 'expression' | 'result') => void;
}

export default function HistorySidebar({
  isOpen,
  onClose,
  history,
  onClear,
  onSelect,
}: HistorySidebarProps) {
  const formatTime = (dateInput: Date | string) => {
    const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div id="history-backdrop" className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop Overlay */}
          <motion.div
            id="history-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
          />

          {/* Sidebar Panel */}
          <motion.div
            id="history-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="relative w-full max-w-sm sm:max-w-md h-full bg-white shadow-2xl flex flex-col border-l border-slate-100"
          >
            {/* Header */}
            <div id="history-header" className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2 text-slate-800">
                <Clock className="w-5 h-5 text-slate-500" />
                <h3 className="font-display font-semibold text-lg tracking-tight">Calculation History</h3>
              </div>
              <button
                id="close-history-btn"
                onClick={onClose}
                className="p-2 hover:bg-slate-200/80 rounded-full text-slate-500 hover:text-slate-800 transition-colors"
                aria-label="Close history"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content List */}
            <div id="history-container" className="flex-1 overflow-y-auto p-5 space-y-4">
              {history.length === 0 ? (
                <div id="empty-history-state" className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
                  <div className="p-4 bg-slate-50 rounded-full text-slate-400">
                    <Clock className="w-8 h-8 stroke-[1.5]" />
                  </div>
                  <p className="font-sans font-medium text-slate-600">No calculations recorded</p>
                  <p className="font-sans text-xs text-slate-400 max-w-[200px]">
                    Your calculations will appear here as you perform them.
                  </p>
                </div>
              ) : (
                history.map((item) => (
                  <div
                    id={`history-item-${item.id}`}
                    key={item.id}
                    className="p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-slate-200 transition-all flex flex-col group relative overflow-hidden"
                  >
                    <span className="text-[10px] font-mono text-slate-400 self-end mb-1">
                      {formatTime(item.timestamp)}
                    </span>
                    <div className="font-mono text-sm text-slate-500 text-right pr-2 truncate break-all mb-1">
                      {item.expression}
                    </div>
                    <div className="font-display font-bold text-lg text-slate-800 text-right pr-2 tracking-tight truncate mb-3">
                      = {item.result}
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-200/60 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        id={`use-expr-${item.id}`}
                        onClick={() => onSelect(item, 'expression')}
                        className="py-1.5 px-3 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs text-slate-600 font-sans font-medium flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                      >
                        <CornerDownLeft className="w-3.5 h-3.5 text-slate-500" />
                        Use Expression
                      </button>
                      <button
                        id={`use-res-${item.id}`}
                        onClick={() => onSelect(item, 'result')}
                        className="py-1.5 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs text-white font-sans font-medium flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-300" />
                        Use Result
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Clear Control */}
            {history.length > 0 && (
              <div id="history-footer" className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                <button
                  id="clear-all-history-btn"
                  onClick={onClear}
                  className="py-2.5 px-4 rounded-xl text-red-600 hover:bg-red-50 text-xs font-sans font-semibold flex items-center gap-2 hover:text-red-700 transition"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear History
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
