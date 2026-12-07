interface QuantityStepperProps {
  value: number;
  max?: number;
  min?: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}

export function QuantityStepper({
  value,
  max = 99,
  min = 1,
  disabled = false,
  onChange,
}: QuantityStepperProps) {
  return (
    <div className="qty">
      <button
        type="button"
        className="qty-button"
        aria-label="Quitar una unidad"
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        −
      </button>
      <span className="qty-value">{value}</span>
      <button
        type="button"
        className="qty-button"
        aria-label="Agregar una unidad"
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        +
      </button>
    </div>
  );
}
