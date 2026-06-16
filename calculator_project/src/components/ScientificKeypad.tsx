import CalculatorButton from './CalculatorButton';

interface ScientificKeypadProps {
  onAction: (actionCode: string) => void;
}

export default function ScientificKeypad({ onAction }: ScientificKeypadProps) {
  const scientificButtons = [
    { id: 'sci-sin', label: 'sin', action: 'sin(' },
    { id: 'sci-cos', label: 'cos', action: 'cos(' },
    { id: 'sci-tan', label: 'tan', action: 'tan(' },
    { id: 'sci-sqrt', label: '√', action: 'sqrt(' },
    { id: 'sci-pow', label: 'xʸ', action: '^' },
    { id: 'sci-ln', label: 'ln', action: 'ln(' },
    { id: 'sci-log', label: 'log', action: 'log(' },
    { id: 'sci-recip', label: '1/x', action: '1/(' },
    { id: 'sci-pi', label: 'π', action: 'π' },
    { id: 'sci-e', label: 'e', action: 'e' },
    { id: 'sci-open-paren', label: '(', action: '(' },
    { id: 'sci-close-paren', label: ')', action: ')' },
  ];

  return (
    <div id="scientific-keypad-grid" className="grid grid-cols-3 gap-2.5 sm:gap-3">
      {scientificButtons.map((btn) => (
        <CalculatorButton
          key={btn.id}
          id={btn.id}
          label={btn.label}
          onClick={() => onAction(btn.action)}
          variant="scientific"
        />
      ))}
    </div>
  );
}
