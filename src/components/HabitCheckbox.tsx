import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HabitCheckboxProps {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}

export function HabitCheckbox({ checked, onChange, disabled }: HabitCheckboxProps) {
  return (
    <button
      onClick={onChange}
      disabled={disabled}
      className={cn(
        "habit-checkbox flex items-center justify-center transition-all duration-200",
        checked && "checked",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      {checked && (
        <Check className="w-4 h-4 text-primary-foreground animate-scale-in" />
      )}
    </button>
  );
}
