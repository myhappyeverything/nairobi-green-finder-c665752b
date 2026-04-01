import { useState, useMemo, useEffect } from 'react';
import { MapPin, Locate, Map, List, X } from 'lucide-react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useRecyclingSpots } from '@/hooks/useData';
import { haversineDistance, MATERIAL_TYPES, SEARCH_RADIUS_KM, RecyclingSpot } from '@/lib/constants';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { AddressSearch } from '@/components/AddressSearch';
import { SpotCard } from '@/components/SpotCard';
import { SpotDetail } from '@/components/SpotDetail';
import { RecyclingMap } from '@/components/RecyclingMap';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function MapPage() {
  const geo = useGeolocation();
  const { data: spots = [] } = useRecyclingSpots();

  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [selectedSpot, setSelectedSpot] = useState<RecyclingSpot | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');

  const toggleMaterial = (m: string) => {
    setSelectedMaterials((prev) =>
      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
    );
  };

  const filteredSpots = useMemo(() => {
    let result = spots.map((s) => ({
      ...s,
      distance: geo.isUserLocation
        ? haversineDistance(geo.lat, geo.lng, s.latitude, s.longitude)
        : undefined,
    }));

    if (geo.isUserLocation) {
      result = result.filter((s) => (s.distance ?? Infinity) <= SEARCH_RADIUS_KM);
    }
    if (selectedMaterials.length > 0) {
      result = result.filter((s) =>
        s.materials?.some((m) => selectedMaterials.includes(m))
      );
    }
    if (geo.isUserLocation) {
      result.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
    }
    return result;
  }, [spots, geo.lat, geo.lng, selectedMaterials]);

  useEffect(() => {
    if (geo.error) toast.error(geo.error);
  }, [geo.error]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      {/* Mobile list/map toggle (must be outside the hidden panel) */}
      <div className="lg:hidden border-b border-border/60 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 sticky top-16 z-40">
        <div className="container py-2">
          <div className="grid grid-cols-2 rounded-xl border border-border/60 overflow-hidden">
            <button
              onClick={() => setMobileView('list')}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-colors ${
                mobileView === 'list'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background text-muted-foreground'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
            <button
              onClick={() => setMobileView('map')}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-colors ${
                mobileView === 'map'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background text-muted-foreground'
              }`}
            >
              <Map className="h-3.5 w-3.5" />
              Map
            </button>
          </div>

          {/* Filters (available even when left panel hidden) */}
          <div className="mt-2 flex gap-1.5 overflow-x-auto chips-scroll pb-1">
            <button
              onClick={() => setSelectedMaterials([])}
              className={`shrink-0 text-[11px] px-3 py-1.5 rounded-full font-medium transition-all ${
                selectedMaterials.length === 0
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted/60 text-muted-foreground hover:bg-muted'
              }`}
            >
              All
            </button>
            {MATERIAL_TYPES.map((m) => (
              <button
                key={m}
                onClick={() => toggleMaterial(m)}
                className={`shrink-0 text-[11px] px-3 py-1.5 rounded-full font-medium transition-all ${
                  selectedMaterials.includes(m)
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted/60 text-muted-foreground hover:bg-muted'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="flex-1 flex flex-col lg:flex-row">
        {/* Left Panel */}
        <div className={`w-full lg:w-[400px] xl:w-[440px] flex flex-col border-r border-border/60 bg-card ${mobileView === 'map' ? 'hidden lg:flex' : 'flex'}`}>
          {/* Search + Location */}
          <div className="p-3 border-b border-border/60 space-y-2">
            <AddressSearch onSelect={(lat, lng) => geo.setLocation(lat, lng)} />
            {geo.isUserLocation ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-background px-3 py-2">
                <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <Locate className="h-3.5 w-3.5 text-primary" />
                  Using your location
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={geo.clearUserLocation}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-xs text-muted-foreground hover:text-foreground"
                onClick={geo.requestLocation}
                disabled={geo.loading}
              >
                <Locate className="h-3.5 w-3.5 mr-1.5" />
                {geo.loading ? 'Getting location...' : 'Use my current location'}
              </Button>
            )}
          </div>

          {/* Filter chips */}
          <div className="p-3 border-b border-border/60">
            <div className="flex gap-1.5 overflow-x-auto chips-scroll pb-0.5">
              <button
                onClick={() => { setSelectedMaterials([]); }}
                className={`shrink-0 text-[11px] px-3 py-1.5 rounded-full font-medium transition-all ${
                  selectedMaterials.length === 0
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted/60 text-muted-foreground hover:bg-muted'
                }`}
              >
                All
              </button>
              {MATERIAL_TYPES.map((m) => (
                <button
                  key={m}
                  onClick={() => toggleMaterial(m)}
                  className={`shrink-0 text-[11px] px-3 py-1.5 rounded-full font-medium transition-all ${
                    selectedMaterials.includes(m)
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'bg-muted/60 text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Results */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredSpots.length > 0 ? (
              filteredSpots.map((spot) => (
                <SpotCard
                  key={spot.id}
                  spot={spot}
                  distance={geo.isUserLocation ? spot.distance : undefined}
                  onClick={() => setSelectedSpot(spot)}
                />
              ))
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <MapPin className="h-8 w-8 mx-auto mb-3 opacity-30" />
                <p className="font-medium text-sm">No spots found</p>
                <p className="text-xs mt-1">Try a different location or adjust filters</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Map */}
        <div className={`relative min-h-[400px] lg:flex-1 ${mobileView === 'list' ? 'hidden lg:block' : 'block flex-1'}`}>
          <RecyclingMap
            key={mobileView}
            center={[geo.lat, geo.lng]}
            spots={filteredSpots}
            recyclers={[]}
            showRecyclers={false}
            userLocation={geo.isUserLocation ? { lat: geo.lat, lng: geo.lng } : undefined}
            onSpotClick={setSelectedSpot}
          />
        </div>
      </main>

      {selectedSpot && <SpotDetail spot={selectedSpot} onClose={() => setSelectedSpot(null)} />}
      <Footer />
    </div>
  );
}
