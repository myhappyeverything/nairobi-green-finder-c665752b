import { useEffect, useMemo, useState } from 'react';
import { GoogleMap, InfoWindow, Marker, useJsApiLoader } from '@react-google-maps/api';
import { RecyclingSpot, PickupRecycler, DEFAULT_ZOOM } from '@/lib/constants';
import { GOOGLE_MAPS_API_KEY, GOOGLE_MAPS_LIBRARIES } from '@/lib/googleMaps';
import { Button } from '@/components/ui/button';

// Vibrant green pin with recycling symbol
const greenIconSvg = `<svg width="36" height="48" viewBox="0 0 36 48" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="greenGrad" x1="18" y1="1" x2="18" y2="46" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#4ade80"/>
      <stop offset="100%" stop-color="#16a34a"/>
    </linearGradient>
    <filter id="gShadow" x="-40%" y="-20%" width="180%" height="180%">
      <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#166534" flood-opacity="0.5"/>
    </filter>
  </defs>
  <g filter="url(#gShadow)">
    <path d="M18 1C8.611 1 1 8.611 1 18c0 13.125 17 28 17 28S35 31.125 35 18C35 8.611 27.389 1 18 1z" fill="url(#greenGrad)"/>
  </g>
  <circle cx="18" cy="17" r="10.5" fill="white" fill-opacity="0.96"/>
  <path d="M18 10.5 L21.5 16 L25 16 L21.5 21.5 L23.5 21.5 L18 25 L12.5 21.5 L14.5 21.5 L11 16 L14.5 16 Z" fill="none" stroke="#16a34a" stroke-width="1.3" stroke-linejoin="round"/>
  <circle cx="18" cy="17.5" r="2.2" fill="#16a34a"/>
</svg>`;

// Vibrant purple pin for recyclers
const purpleIconSvg = `<svg width="36" height="48" viewBox="0 0 36 48" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="purpleGrad" x1="18" y1="1" x2="18" y2="46" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#a78bfa"/>
      <stop offset="100%" stop-color="#7c3aed"/>
    </linearGradient>
    <filter id="pShadow" x="-40%" y="-20%" width="180%" height="180%">
      <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#4c1d95" flood-opacity="0.5"/>
    </filter>
  </defs>
  <g filter="url(#pShadow)">
    <path d="M18 1C8.611 1 1 8.611 1 18c0 13.125 17 28 17 28S35 31.125 35 18C35 8.611 27.389 1 18 1z" fill="url(#purpleGrad)"/>
  </g>
  <circle cx="18" cy="17" r="10.5" fill="white" fill-opacity="0.96"/>
  <rect x="10" y="13.5" width="11" height="7" rx="1" stroke="#7c3aed" stroke-width="1.4" fill="none"/>
  <path d="M21 15.5l3.5 2v3H21v-5z" stroke="#7c3aed" stroke-width="1.4" stroke-linejoin="round" fill="none"/>
  <circle cx="13" cy="22" r="1.3" fill="#7c3aed"/>
  <circle cx="22" cy="22" r="1.3" fill="#7c3aed"/>
</svg>`;

// Desaturated map style — roads and land stay muted so coloured pins pop
const MUTED_MAP_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ saturation: -65 }, { lightness: 8 }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#607060' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f4f4f0' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#e2e2da' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#ede8e0' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#b0cccc' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#c4d8c0' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'simplified' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#c4ccc4' }] },
];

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
            scaledSize: new google.maps.Size(36, 48),
            anchor: new google.maps.Point(18, 48),
          }
        : undefined,
    []
  );

  const purpleIcon = useMemo(
    () =>
      typeof google !== 'undefined'
        ? {
            url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(purpleIconSvg)}`,
            scaledSize: new google.maps.Size(36, 48),
            anchor: new google.maps.Point(18, 48),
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
          styles: MUTED_MAP_STYLE,
        }}
      >
        {userLocation && (
          <Marker
            position={userLocation}
            zIndex={999}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 8,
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
            zIndex={activeSpotId === spot.id ? 100 : 10}
            onClick={() => setActiveSpotId(spot.id)}
          >
            {activeSpotId === spot.id && (
              <InfoWindow onCloseClick={() => setActiveSpotId(null)}>
                <div className="p-1 min-w-[180px]">
                  {spot.photo_urls && spot.photo_urls.length > 0 && (
                    <img
                      src={spot.photo_urls[0]}
                      alt={spot.name}
                      className="w-full h-24 object-cover rounded-md mb-2"
                    />
                  )}
                  <p className="font-semibold text-sm">{spot.name}</p>
                  {spot.address && (
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{spot.address}</p>
                  )}
                  {spot.materials && (
                    <p className="text-xs text-gray-400 mt-1">{spot.materials.slice(0, 2).join(', ')}</p>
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
            zIndex={activeRecyclerId === r.id ? 100 : 10}
            onClick={() => setActiveRecyclerId(r.id)}
          >
            {activeRecyclerId === r.id && (
              <InfoWindow onCloseClick={() => setActiveRecyclerId(null)}>
                <div className="p-1 min-w-[160px]">
                  {r.logo_url && (
                    <img
                      src={r.logo_url}
                      alt={r.name}
                      className="h-10 w-10 rounded-lg object-cover border mb-2"
                    />
                  )}
                  <p className="font-semibold text-sm">{r.name}</p>
                  <p className="text-xs text-gray-500">{r.service_area}</p>
                </div>
              </InfoWindow>
            )}
          </Marker>
        ))}
      </GoogleMap>
    </div>
  );
}
