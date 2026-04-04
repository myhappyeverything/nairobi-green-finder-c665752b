import { PickupRecycler } from '@/lib/constants';
import { MaterialChipList } from '@/components/MaterialChip';
import { Phone, Globe, MessageCircle, MapPin, Recycle } from 'lucide-react';

interface RecyclerCardProps {
  recycler: PickupRecycler;
}

export function RecyclerCard({ recycler }: RecyclerCardProps) {
  const initials = recycler.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="bg-card border border-border/60 rounded-2xl p-5 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5 min-w-0 overflow-hidden">
      <div className="flex items-start gap-3">
        {/* Logo or fallback avatar */}
        {recycler.logo_url ? (
          <div className="h-14 w-14 rounded-xl overflow-hidden border border-border/60 shadow-sm shrink-0 bg-muted">
            <img
              src={recycler.logo_url}
              alt={`${recycler.name} logo`}
              className="h-full w-full object-contain p-1"
              onError={(e) => {
                // Fallback to initials if image fails to load
                (e.currentTarget.parentElement as HTMLElement).innerHTML = `
                  <div class="h-full w-full flex items-center justify-center bg-violet-50">
                    <span class="font-bold text-sm text-violet-600">${initials}</span>
                  </div>`;
              }}
            />
          </div>
        ) : (
          <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-violet-100 to-purple-200 flex items-center justify-center shrink-0 shadow-sm border border-purple-100">
            <span className="font-bold text-[15px] text-violet-700">{initials}</span>
          </div>
        )}

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground text-[15px] leading-tight">{recycler.name}</h3>
          {recycler.service_area && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{recycler.service_area}</span>
            </p>
          )}
          {/* Pickup badge */}
          <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full">
            <Recycle className="h-2.5 w-2.5" />
            Pickup available
          </span>
        </div>
      </div>

      {recycler.description && (
        <p className="text-sm text-foreground/70 mt-3 line-clamp-2 leading-relaxed">{recycler.description}</p>
      )}

      <div className="mt-3">
        <MaterialChipList materials={recycler.materials || []} max={4} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {recycler.whatsapp && (
          <a
            href={`https://wa.me/${recycler.whatsapp.replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-primary/10 text-primary hover:bg-primary/15 transition-colors"
          >
            <MessageCircle className="h-3 w-3" />
            WhatsApp
          </a>
        )}
        {recycler.phone && (
          <a
            href={`tel:${recycler.phone}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-muted text-muted-foreground hover:bg-muted/70 transition-colors"
          >
            <Phone className="h-3 w-3" />
            Call
          </a>
        )}
        {recycler.website && (
          <a
            href={recycler.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-muted text-muted-foreground hover:bg-muted/70 transition-colors"
          >
            <Globe className="h-3 w-3" />
            Website
          </a>
        )}
      </div>
    </div>
  );
}
