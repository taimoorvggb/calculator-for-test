import { motion } from 'motion/react';
import { ReactNode } from 'react';

interface CalculatorButtonProps {
  key?: string;
  id: string;
  label: string | ReactNode;
  onClick: () => void;
  variant?: 'number' | 'operator' | 'action' | 'scientific' | 'equals';
  colSpan?: number;
}

export default function CalculatorButton({
  id,
  label,
  onClick,
  variant = 'number',
  colSpan = 1,
}: CalculatorButtonProps) {
  // Theme color maps for different buttons
  const variantClasses = {
    number: 'bg-white hover:bg-slate-50 text-slate-800 border-slate-100 shadow-sm active:bg-slate-100/80',
    operator: 'bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-500/10 active:bg-amber-700',
    action: 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200/50 shadow-sm active:bg-slate-300',
    scientific: 'bg-slate-50 hover:bg-indigo-50/70 text-indigo-900 border-slate-100 hover:border-indigo-100/50 hover:text-indigo-700 font-medium active:bg-indigo-100/60',
    equals: 'bg-slate-900 hover:bg-slate-800 text-white shadow-md shadow-slate-900/10 active:bg-black',
  };

  const getColSpanClass = () => {
    if (colSpan === 2) return 'col-span-2';
    if (colSpan === 3) return 'col-span-3';
    return '';
  };

  return (
    <motion.button
      id={id}
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.95, y: 1 }}
      transition={{ type: 'spring', stiffness: 450, damping: 20 }}
      onClick={onClick}
      className={`
        ${variantClasses[variant]}
        ${getColSpanClass()}
        aspect-square flex items-center justify-center rounded-2xl
        font-display text-lg sm:text-2xl font-semibold select-none
        border transition-colors duration-150 cursor-pointer outline-none focus:ring-2 focus:ring-slate-300
      `}
      aria-label={typeof label === 'string' ? label : id}
    >
      {label}
    </motion.button>
  );
}
