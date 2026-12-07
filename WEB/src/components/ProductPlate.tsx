import type { CSSProperties } from "react";

interface ProductPlateProps {
  id: number;
  category: string;
  name: string;
  compact?: boolean;
}

const CATEGORY_TINTS: Record<string, string> = {
  Tecnología: "oklch(0.952 0.01 245)",
  Hogar: "oklch(0.956 0.01 80)",
  Moda: "oklch(0.956 0.009 25)",
  Deportes: "oklch(0.956 0.01 150)",
};

export function ProductPlate({
  id,
  category,
  name,
  compact = false,
}: ProductPlateProps) {
  const shape = Math.abs(id) % 4;
  const tint = CATEGORY_TINTS[category] ?? "oklch(0.952 0.004 250)";

  return (
    <div
      className={compact ? "plate plate-compact" : "plate"}
      style={{ "--plate-tint": tint } as CSSProperties}
      role="img"
      aria-label={`Placa de catálogo de ${name}`}
    >
      <span className="plate-shape" data-shape={shape} aria-hidden="true">
        <span className="plate-accent" />
      </span>

      {!compact && (
        <span className="plate-index mono">
          NW-{String(id).padStart(4, "0")}
        </span>
      )}
    </div>
  );
}
