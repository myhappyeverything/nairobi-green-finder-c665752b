import { useState, useMemo } from 'react';
import { usePickupRecyclers } from '@/hooks/useData';
import { MATERIAL_TYPES } from '@/lib/constants';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { RecyclerCard } from '@/components/RecyclerCard';
import { Truck } from 'lucide-react';

export default function PickupRecyclersPage() {
  const { data: recyclers = [] } = usePickupRecyclers();
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);

  const toggleMaterial = (m: string) => {
    setSelectedMaterials((prev) =>
      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
    );
  };

  const filtered = useMemo(() => {
    if (selectedMaterials.length === 0) return recyclers;
    return recyclers.filter((r) =>
      r.materials?.some((m) => selectedMaterials.includes(m))
    );
  }, [recyclers, selectedMaterials]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 container py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-primary/10 mb-4">
            <Truck className="h-7 w-7 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Recyclers Who Come To You</h1>
          <p className="text-muted-foreground mt-2">These recyclers offer pickup services across Nairobi</p>
        </div>

        {/* Filters */}
        <div className="w-full flex gap-2 overflow-x-auto chips-scroll pb-3 mb-6">
          <button
            onClick={() => setSelectedMaterials([])}
            className={`shrink-0 text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
              selectedMaterials.length === 0
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            All
          </button>
          {MATERIAL_TYPES.map((m) => (
            <button
              key={m}
              onClick={() => toggleMaterial(m)}
              className={`shrink-0 text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                selectedMaterials.includes(m)
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((r) => (
            <RecyclerCard key={r.id} recycler={r} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p className="font-medium">No recyclers match your filters</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
