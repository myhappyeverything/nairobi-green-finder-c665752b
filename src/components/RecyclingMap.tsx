import { useEffect, useMemo, useState } from 'react';
import { GoogleMap, InfoWindow, Marker, useJsApiLoader } from '@react-google-maps/api';
import { RecyclingSpot, PickupRecycler, DEFAULT_ZOOM } from '@/lib/constants';
import { GOOGLE_MAPS_API_KEY, GOOGLE_MAPS_LIBRARIES } from '@/lib/googleMaps';
import { Button } from '@/components/ui/button';

const greenIconSvg = `<svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 22 14 22s14-11.5 14-22C28 6.268 21.732 0 14 0z" fill="#1a5c3a"/>
  <circle cx="14" cy="13" r="6" fill="white"/>
  <path d="M14 9l-1.5 2.5H11l1.5 2.5L11 16.5h1.5L14 19l1.5-2.5H17l-1.5-2.5L17 11.5h-1.5L14 9z" fill="#1a5c3a"/>
</svg>`;

const purpleIconSvg = `<svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 22 14 22s14-11.5 14-22C28 6.268 21.732 0 14 0z" fill="#7c3aed"/>
  <circle cx="14" cy="13" r="6" fill="white"/>
  <path d="M11 13h6M14 10v6" stroke="#7c3aed" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

interface RecyclingMapProps {
  center: [number, number];
  spots: RecyclingSpot[];
  recyclers?: PickupRecycler[];
  showRecyclers?: boolean;
  userLocation?: { lat: number; lng: number };
  onSpotClick: (spot: RecyclingSpot) => void;
}

export function RecyclingMap({ center, spots, recyclers = [], showRecyclers = false, userLocation, onSpotClick }: RecyclingMapProps) {
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [activeSpotId, setActiveSpotId] = useState<string | null>(null);
  const [activeRecyclerId, setActiveRecyclerId] = useState<string | null>(null);

  const { isLoaded } = useJsApiLoader({
    id: 'google-maps-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY || '',
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  useEffect(() => {
    if (!map) return;
    map.panTo({ lat: center[0], lng: center[1] });
    map.setZoom(DEFAULT_ZOOM);
  }, [center, map]);

  useEffect(() => {
    if (!map || typeof google === 'undefined') return;
    const t = window.setTimeout(() => {
      google.maps.event.trigger(map, 'resize');
      map.panTo({ lat: center[0], lng: center[1] });
    }, 150);
    return () => window.clearTimeout(t);
  }, [map, center]);

  const greenIcon = useMemo(
    () =>
      typeof google !== 'undefined'
        ? {
            url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(greenIconSvg)}`,
            scaledSize: new google.maps.Size(28, 36),
            anchor: new google.maps.Point(14, 36),
          }
        : undefined,
    []
  );

  const purpleIcon = useMemo(
    () =>
      typeof google !== 'undefined'
        ? {
            url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(purpleIconSvg)}`,
            scaledSize: new google.maps.Size(28, 36),
            anchor: new google.maps.Point(14, 36),
          }
        : undefined,
    []
  );

  const mapContainerStyle = useMemo(() => ({ width: '100%', height: '100%' }), []);

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="h-full min-h-[400px] w-full grid place-items-center text-sm text-muted-foreground">
        Missing <code>VITE_GOOGLE_MAPS_API_KEY</code>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="h-full min-h-[400px] w-full grid place-items-center text-sm text-muted-foreground">
        Loading map...
      </div>
    );
  }

  return (
    <div className="h-[70vh] min-h-[400px] w-full overflow-hidden rounded-xl lg:h-full">
      <GoogleMap
        center={{ lat: center[0], lng: center[1] }}
        zoom={DEFAULT_ZOOM}
        mapContainerStyle={mapContainerStyle}
        onLoad={(m) => setMap(m)}
        options={{
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: false,
        }}
      >
        {userLocation && (
          <Marker
            position={userLocation}
            zIndex={999}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 7,
              fillColor: '#2563EB',
              fillOpacity: 1,
              strokeColor: '#FFFFFF',
              strokeOpacity: 1,
              strokeWeight: 3,
            }}
          />
        )}

        {!showRecyclers && spots.map((spot) => (
          <Marker
            key={spot.id}
            position={{ lat: spot.latitude, lng: spot.longitude }}
            icon={greenIcon}
            onClick={() => setActiveSpotId(spot.id)}
          >
            {activeSpotId === spot.id && (
              <InfoWindow onCloseClick={() => setActiveSpotId(null)}>
                <div className="p-1 min-w-[160px]">
                  <p className="font-semibold text-sm">{spot.name}</p>
                  {spot.materials && (
                    <p className="text-xs text-muted-foreground mt-1">{spot.materials.slice(0, 2).join(', ')}</p>
                  )}
                  <Button
                    size="sm"
                    className="mt-2 w-full text-xs h-7"
                    onClick={() => onSpotClick(spot)}
                  >
                    View Details
                  </Button>
                </div>
              </InfoWindow>
            )}
          </Marker>
        ))}

        {showRecyclers && recyclers.map((r, i) => (
          <Marker
            key={r.id}
            position={{ lat: -1.2921 + (i * 0.01), lng: 36.8219 + (i * 0.01) }}
            icon={purpleIcon}
            onClick={() => setActiveRecyclerId(r.id)}
          >
            {activeRecyclerId === r.id && (
              <InfoWindow onCloseClick={() => setActiveRecyclerId(null)}>
                <div className="p-1">
                  <p className="font-semibold text-sm">{r.name}</p>
                  <p className="text-xs text-muted-foreground">{r.service_area}</p>
                </div>
              </InfoWindow>
            )}
          </Marker>
        ))}
      </GoogleMap>
    </div>
  );
}
