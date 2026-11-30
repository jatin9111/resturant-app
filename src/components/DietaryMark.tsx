import { DietaryClass } from '../types';

interface DietaryMarkProps {
  dietary: DietaryClass;
  size?: 'sm' | 'md';
}

export function DietaryMark({ dietary, size = 'sm' }: DietaryMarkProps) {
  const isVeg = dietary === 'Pure Veg';
  const outerSize = size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5';
  const innerSize = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';

  return (
    <span
      aria-label={dietary}
      title={dietary}
      className={`${outerSize} inline-flex items-center justify-center rounded-full border p-0.5 shrink-0 ${
        isVeg ? 'border-emerald-700' : 'border-amber-800'
      }`}
    >
      <span
        className={`${innerSize} rounded-full ${
          isVeg ? 'bg-emerald-700' : 'bg-amber-800'
        }`}
      />
    </span>
  );
}
