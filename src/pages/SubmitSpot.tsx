import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { AddressSearch } from '@/components/AddressSearch';
import { MATERIAL_TYPES } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { MapPin, CheckCircle2 } from 'lucide-react';
import { useSubmitSpot } from '@/hooks/useData';
import { Link, useLocation } from 'react-router-dom';

interface SpotFormData {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  description: string;
  opening_hours: string;
  phone: string;
  website: string;
  submitted_by_name: string;
  submitted_by_email: string;
}

export default function SubmitSpotPage() {
  const location = useLocation();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<SpotFormData>();
  const [materials, setMaterials] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const submitSpot = useSubmitSpot();

  const toggleMaterial = (m: string) => {
    setMaterials((prev) => prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]);
  };

  const onSubmit = async (data: SpotFormData) => {
    if (materials.length === 0) {
      toast.error('Please select at least one material type');
      return;
    }
    if (!data.latitude || !data.longitude) {
      toast.error('Please select an address from the suggestions');
      return;
    }
    try {
      await submitSpot.mutateAsync({
        name: data.name,
        description: data.description || null,
        latitude: data.latitude,
        longitude: data.longitude,
        address: data.address || null,
        phone: data.phone || null,
        website: data.website || null,
        opening_hours: data.opening_hours || null,
        photo_urls: null,
        materials,
        submitted_by_name: data.submitted_by_name || null,
        submitted_by_email: data.submitted_by_email || null,
      });
      setSubmitted(true);
    } catch {
      toast.error('Failed to submit. Please try again.');
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container py-16 flex items-center justify-center">
          <div className="text-center max-w-md">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 mb-6">
              <CheckCircle2 className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground">Thanks for your submission!</h2>
            <p className="text-muted-foreground mt-3">
              Your recycling spot has been submitted and will be reviewed by our team. Once approved, it will appear on the map.
            </p>
            <Button className="mt-6" onClick={() => setSubmitted(false)}>Submit Another Spot</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 container py-8 max-w-2xl">
        <div className="flex justify-center mb-6">
          <div className="grid grid-cols-2 rounded-xl border border-border/60 overflow-hidden w-full max-w-md">
            <Link
              to="/submit"
              className={`flex items-center justify-center gap-2 py-2.5 text-sm font-semibold transition-colors ${
                location.pathname === '/submit'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              Drop-off Spot
            </Link>
            <Link
              to="/submit-recycler"
              className={`flex items-center justify-center gap-2 py-2.5 text-sm font-semibold transition-colors ${
                location.pathname === '/submit-recycler'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              Pickup Recycler
            </Link>
          </div>
        </div>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-primary/10 mb-4">
            <MapPin className="h-7 w-7 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Add a Recycling Spot</h1>
          <p className="text-muted-foreground mt-2">Know a recycling drop-off point? Help the community find it!</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="bg-card border rounded-xl p-6 space-y-5">
          <div>
            <label className="text-sm font-medium text-foreground">Spot Name *</label>
            <Input {...register('name', { required: true })} placeholder="e.g. TakaTaka Solutions" className="mt-1" />
            {errors.name && <p className="text-xs text-destructive mt-1">Name is required</p>}
          </div>

          <div>
            <label className="text-sm font-medium text-foreground">Address *</label>
            <div className="mt-1">
              <AddressSearch
                placeholder="Search for address..."
                onSelect={(lat, lng, display) => {
                  setValue('address', display);
                  setValue('latitude', lat);
                  setValue('longitude', lng);
                }}
              />
            </div>
            <input type="hidden" {...register('latitude', { required: true })} />
            <input type="hidden" {...register('longitude', { required: true })} />
            {(errors.latitude || errors.longitude) && <p className="text-xs text-destructive mt-1">Please select an address from the suggestions</p>}
          </div>

          <div>
            <label className="text-sm font-medium text-foreground">Description</label>
            <Textarea {...register('description')} placeholder="What makes this spot special?" className="mt-1" rows={3} />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Materials Accepted *</label>
            <div className="grid grid-cols-2 gap-2">
              {MATERIAL_TYPES.map((m) => (
                <label key={m} className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox checked={materials.includes(m)} onCheckedChange={() => toggleMaterial(m)} />
                  {m}
                </label>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground">Opening Hours</label>
              <Input {...register('opening_hours')} placeholder="Mon-Fri 8am-5pm" className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Phone Number</label>
              <Input {...register('phone')} placeholder="+254..." className="mt-1" />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground">Website</label>
            <Input {...register('website')} placeholder="https://..." className="mt-1" />
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t">
            <div>
              <label className="text-sm font-medium text-foreground">Your Name (optional)</label>
              <Input {...register('submitted_by_name')} placeholder="Your name" className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Your Email (optional)</label>
              <Input {...register('submitted_by_email')} placeholder="your@email.com" className="mt-1" />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
            disabled={submitSpot.isPending}
          >
            {submitSpot.isPending ? 'Submitting...' : 'Submit for Review'}
          </Button>
        </form>
      </main>
      <Footer />
    </div>
  );
}
