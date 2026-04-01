import { RecyclingSpot, getDirectionsUrl } from '@/lib/constants';
import { MaterialChipList } from '@/components/MaterialChip';
import { MapPin, Navigation } from 'lucide-react';

interface SpotCardProps {
  spot: RecyclingSpot;
  distance?: number;
  onClick: () => void;
}

export function SpotCard({ spot, distance, onClick }: SpotCardProps) {
  return (
    <div
      className="bg-card border border-border/60 rounded-2xl p-4 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200 cursor-pointer hover:-translate-y-0.5"
      onClick={onClick}
    >
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground truncate text-[15px]">{spot.name}</h3>
          {spot.address && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{spot.address}</span>
            </p>
          )}
        </div>
        {distance !== undefined && (
          <span className="text-[11px] font-semibold text-primary bg-primary/8 px-2.5 py-1 rounded-full whitespace-nowrap">
            {distance.toFixed(1)} km
          </span>
        )}
      </div>

      <div className="mt-3">
        <MaterialChipList materials={spot.materials || []} max={3} />
      </div>

      <div className="mt-3">
        <a
          href={getDirectionsUrl(spot.latitude, spot.longitude)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
        >
          <Navigation className="h-3 w-3" />
          Get Directions
        </a>
      </div>
    </div>
  );
}
