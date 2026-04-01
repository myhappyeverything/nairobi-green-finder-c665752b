import { PickupRecycler } from '@/lib/constants';
import { MaterialChipList } from '@/components/MaterialChip';
import { Phone, Globe, MessageCircle, MapPin } from 'lucide-react';

interface RecyclerCardProps {
  recycler: PickupRecycler;
}

export function RecyclerCard({ recycler }: RecyclerCardProps) {
  const initials = recycler.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="bg-card border border-border/60 rounded-2xl p-5 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5">
      <div className="flex items-start gap-3">
        {recycler.logo_url ? (
          <img src={recycler.logo_url} alt={recycler.name} className="h-11 w-11 rounded-xl object-cover border" />
        ) : (
          <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
            {initials}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground text-[15px]">{recycler.name}</h3>
          {recycler.service_area && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="h-3 w-3 shrink-0" />
              {recycler.service_area}
            </p>
          )}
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
