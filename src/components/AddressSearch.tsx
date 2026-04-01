import { useState, useEffect, useRef } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { useJsApiLoader } from '@react-google-maps/api';
import { Input } from '@/components/ui/input';
import { GOOGLE_MAPS_API_KEY, GOOGLE_MAPS_LIBRARIES } from '@/lib/googleMaps';

interface PlacesPrediction {
  place_id: string;
  description: string;
}

interface AddressSearchProps {
  onSelect: (lat: number, lng: number, displayName?: string) => void;
  placeholder?: string;
}

export function AddressSearch({ onSelect, placeholder = 'Search for an address or place...' }: AddressSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PlacesPrediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const placesServiceNodeRef = useRef<HTMLDivElement | null>(null);

  const { isLoaded } = useJsApiLoader({
    id: 'google-maps-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY || '',
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!isLoaded || !GOOGLE_MAPS_API_KEY || query.length < 3 || typeof google === 'undefined') {
      setResults([]);
      setOpen(false);
      return;
    }
    timerRef.current = setTimeout(async () => {
      try {
        setLoading(true);
        const service = new google.maps.places.AutocompleteService();
        const predictions = await service.getPlacePredictions({
          input: query,
          componentRestrictions: { country: 'ke' },
        });
        const mapped = (predictions.predictions ?? []).slice(0, 5).map((p) => ({
          place_id: p.place_id,
          description: p.description,
        }));
        setResults(mapped);
        setOpen(mapped.length > 0);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [query, isLoaded]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      <div ref={placesServiceNodeRef} className="hidden" />
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="pl-9 pr-9 h-10 bg-background border-border/60 focus:border-primary/40"
        />
        {loading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />}
      </div>
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-card border rounded-xl shadow-xl z-50 max-h-60 overflow-y-auto">
          {results.map((r) => (
            <button
              key={r.place_id}
              className="w-full text-left px-3.5 py-2.5 text-sm hover:bg-muted/60 transition-colors border-b border-border/40 last:border-b-0"
              onClick={async () => {
                if (!placesServiceNodeRef.current || typeof google === 'undefined') return;
                const service = new google.maps.places.PlacesService(placesServiceNodeRef.current);
                const details = await new Promise<google.maps.places.PlaceResult | null>((resolve) => {
                  service.getDetails(
                    { placeId: r.place_id, fields: ['geometry', 'formatted_address', 'name'] },
                    (place, status) => {
                      if (status !== google.maps.places.PlacesServiceStatus.OK || !place) {
                        resolve(null);
                        return;
                      }
                      resolve(place);
                    }
                  );
                });
                const location = details?.geometry?.location;
                if (!location) return;
                const display = details.formatted_address || details.name || r.description;
                onSelect(location.lat(), location.lng(), display);
                setQuery(display.split(',').slice(0, 2).join(','));
                setOpen(false);
              }}
            >
              <span className="line-clamp-2 text-foreground">{r.description}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
