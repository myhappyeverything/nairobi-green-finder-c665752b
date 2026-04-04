import { MATERIAL_COLORS } from '@/lib/constants';

interface MaterialChipProps {
  material: string;
  size?: 'sm' | 'md';
  onClick?: () => void;
  active?: boolean;
}

export function MaterialChip({ material, size = 'sm', onClick, active }: MaterialChipProps) {
  const colorClass = MATERIAL_COLORS[material] || 'bg-muted text-muted-foreground';
  const sizeClass = size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-3 py-1';

  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center rounded-full font-medium whitespace-nowrap transition-all ${sizeClass} ${
        onClick ? 'cursor-pointer hover:opacity-80' : ''
      } ${active ? 'ring-2 ring-primary ring-offset-1' : ''} ${colorClass}`}
    >
      {material}
    </span>
  );
}

interface MaterialChipListProps {
  materials: string[];
  max?: number;
}

export function MaterialChipList({ materials, max = 3 }: MaterialChipListProps) {
  const shown = materials.slice(0, max);
  const extra = materials.length - max;

  return (
    <div className="flex flex-wrap gap-1 min-w-0">
      {shown.map((m) => (
        <MaterialChip key={m} material={m} />
      ))}
      {extra > 0 && (
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted/60 text-muted-foreground font-medium">
          +{extra}
        </span>
      )}
    </div>
  );
}
