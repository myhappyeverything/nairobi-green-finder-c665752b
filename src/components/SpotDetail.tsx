import { RecyclingSpot, getDirectionsUrl, MATERIAL_COLORS } from '@/lib/constants';
import { X, MapPin, Clock, Phone, Globe, Navigation, ImageOff, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface SpotDetailProps {
  spot: RecyclingSpot;
  onClose: () => void;
}

export function SpotDetail({ spot, onClose }: SpotDetailProps) {
  const photos = spot.photo_urls?.filter(Boolean) ?? [];
  const [activePhoto, setActivePhoto] = useState(0);

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
      <div className="fixed inset-0 bg-foreground/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card rounded-t-3xl md:rounded-3xl w-full max-w-lg max-h-[85vh] overflow-y-auto shadow-2xl animate-slide-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-card/90 hover:bg-muted transition-colors shadow-sm"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Photo section */}
        {photos.length > 0 ? (
          <div className="relative h-56 bg-muted overflow-hidden rounded-t-3xl">
            <img
              src={photos[activePhoto]}
              alt={spot.name}
              className="w-full h-full object-cover transition-opacity duration-300"
            />
            {/* Navigation arrows for multiple photos */}
            {photos.length > 1 && (
              <>
                <button
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/30 hover:bg-black/50 text-white transition-colors"
                  onClick={() => setActivePhoto((activePhoto - 1 + photos.length) % photos.length)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/30 hover:bg-black/50 text-white transition-colors"
                  onClick={() => setActivePhoto((activePhoto + 1) % photos.length)}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                {/* Dot indicators */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {photos.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActivePhoto(i)}
                      className={`h-1.5 rounded-full transition-all ${i === activePhoto ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        ) : (
          /* Placeholder when no photos */
          <div className="h-36 bg-primary/5 rounded-t-3xl flex flex-col items-center justify-center gap-2">
            <ImageOff className="h-8 w-8 text-primary/20" />
            <p className="text-xs text-muted-foreground/60">No photos yet</p>
          </div>
        )}

        <div className="p-6">
          <h2 className="text-xl font-bold text-foreground pr-8">{spot.name}</h2>

          {spot.address && (
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-2">
              <MapPin className="h-4 w-4 shrink-0 text-primary" />
              {spot.address}
            </p>
          )}

          {spot.description && (
            <p className="text-sm text-foreground/70 mt-3 leading-relaxed">{spot.description}</p>
          )}

          {spot.materials && spot.materials.length > 0 && (
            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Materials Accepted</h4>
              <div className="flex flex-wrap gap-1.5">
                {spot.materials.map((m) => (
                  <span key={m} className={`text-xs px-2.5 py-1 rounded-full font-medium ${MATERIAL_COLORS[m] || 'bg-muted text-muted-foreground'}`}>
                    {m}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 space-y-2.5">
            {spot.opening_hours && (
              <div className="flex items-center gap-2.5 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-foreground/80">{spot.opening_hours}</span>
              </div>
            )}
            {spot.phone && (
              <div className="flex items-center gap-2.5 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a href={`tel:${spot.phone}`} className="text-primary hover:underline">{spot.phone}</a>
              </div>
            )}
            {spot.website && (
              <div className="flex items-center gap-2.5 text-sm">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <a href={spot.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate">
                  {spot.website}
                </a>
              </div>
            )}
          </div>

          <a
            href={getDirectionsUrl(spot.latitude, spot.longitude)}
            target="_blank"
            rel="noopener noreferrer"
            className="block mt-6"
          >
            <Button className="w-full h-11 rounded-xl text-sm font-semibold">
              <Navigation className="h-4 w-4 mr-2" />
              Get Directions
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}
