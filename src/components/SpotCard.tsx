import { RecyclingSpot, getDirectionsUrl } from '@/lib/constants';
import { MaterialChipList } from '@/components/MaterialChip';
import { MapPin, Navigation, ImageOff } from 'lucide-react';

interface SpotCardProps {
  spot: RecyclingSpot;
  distance?: number;
  onClick: () => void;
}

export function SpotCard({ spot, distance, onClick }: SpotCardProps) {
  const hasPhoto = spot.photo_urls && spot.photo_urls.length > 0;

  return (
    <div
      className="bg-card border border-border/60 rounded-2xl overflow-hidden hover:shadow-lg hover:shadow-primary/5 transition-all duration-200 cursor-pointer hover:-translate-y-0.5"
      onClick={onClick}
    >
      {/* Photo thumbnail */}
      <div className="relative h-32 w-full bg-muted overflow-hidden">
        {hasPhoto ? (
          <img
            src={spot.photo_urls![0]}
            alt={spot.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-primary/5">
            <ImageOff className="h-6 w-6 text-primary/30" />
            <span className="text-[10px] text-muted-foreground/60">No photo yet</span>
          </div>
        )}
        {distance !== undefined && (
          <span className="absolute top-2 right-2 text-[11px] font-semibold text-primary bg-card/90 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-sm">
            {distance.toFixed(1)} km
          </span>
        )}
      </div>

      <div className="p-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground truncate text-[15px]">{spot.name}</h3>
          {spot.address && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{spot.address}</span>
            </p>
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
    </div>
  );
}
