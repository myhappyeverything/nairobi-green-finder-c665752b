import { useEffect, useMemo, useState, useCallback } from 'react';
import { NAIROBI_CENTER } from '@/lib/constants';

interface GeoState {
  lat: number;
  lng: number;
  isUserLocation: boolean;
  loading: boolean;
  error: string | null;
}

const STORAGE_KEY = 'recycleme:geolocation:v1';

function safeReadStoredGeo(): Pick<GeoState, 'lat' | 'lng' | 'isUserLocation'> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as { lat?: unknown; lng?: unknown; isUserLocation?: unknown };
    if (typeof obj.lat !== 'number' || typeof obj.lng !== 'number') return null;
    return { lat: obj.lat, lng: obj.lng, isUserLocation: obj.isUserLocation === true };
  } catch {
    return null;
  }
}

export function useGeolocation() {
  const initial = useMemo(() => safeReadStoredGeo(), []);
  const [geo, setGeo] = useState<GeoState>({
    lat: initial?.lat ?? NAIROBI_CENTER.lat,
    lng: initial?.lng ?? NAIROBI_CENTER.lng,
    isUserLocation: initial?.isUserLocation ?? false,
    loading: false,
    error: null,
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ lat: geo.lat, lng: geo.lng, isUserLocation: geo.isUserLocation })
      );
    } catch {
      // ignore
    }
  }, [geo.lat, geo.lng, geo.isUserLocation]);

  const requestLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      setGeo((g) => ({ ...g, error: 'Geolocation is not supported on this device.' }));
      return;
    }

    if (!window.isSecureContext) {
      setGeo((g) => ({ ...g, error: 'Location access requires HTTPS.' }));
      return;
    }

    setGeo((g) => ({ ...g, loading: true, error: null }));

    const tryGetPosition = (enableHighAccuracy: boolean, timeout: number) =>
      new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy,
          timeout,
          maximumAge: 60000,
        });
      });

    try {
      const pos = await tryGetPosition(true, 12000);
      setGeo({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        isUserLocation: true,
        loading: false,
        error: null,
      });
      return;
    } catch {
      // Retry with lower accuracy; some mobile browsers fail high-accuracy quickly.
    }

    try {
      const pos = await tryGetPosition(false, 10000);
      setGeo({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        isUserLocation: true,
        loading: false,
        error: null,
      });
    } catch (err) {
      const e = err as GeolocationPositionError;
      const message =
        e?.code === 1
          ? 'Location permission denied. Please allow location access in browser settings.'
          : e?.code === 2
            ? 'Unable to determine your location right now.'
            : 'Location request timed out. Please try again.';
      setGeo((g) => ({ ...g, loading: false, error: message }));
    }
  }, []);

  const setLocation = useCallback((lat: number, lng: number) => {
    setGeo({ lat, lng, isUserLocation: false, loading: false, error: null });
  }, []);

  const clearUserLocation = useCallback(() => {
    setGeo({ lat: NAIROBI_CENTER.lat, lng: NAIROBI_CENTER.lng, isUserLocation: false, loading: false, error: null });
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return { ...geo, requestLocation, setLocation, clearUserLocation };
}
