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
        "habit-checkbox flex items-center justify-center",
        checked && "checked",
        disabled && "opacity-40 cursor-not-allowed hover:scale-100 hover:border-muted-foreground/30"
      )}
    >
      {checked && (
        <Check className="w-4 h-4 text-primary-foreground" style={{ animation: 'popIn 0.3s ease-out' }} />
      )}
    </button>
  );
}
