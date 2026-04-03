import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  useAdminSpots, useAdminRecyclers,
  useUpsertSpot, useDeleteSpot,
  useUpsertRecycler, useDeleteRecycler,
} from '@/hooks/useData';
import { RecyclingSpot, PickupRecycler, MATERIAL_TYPES } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  MapPin, Truck, Clock, CheckCheck, XCircle,
  Pencil, Trash2, Plus, LogOut, ShieldCheck,
  ToggleLeft, ToggleRight, Home,
  Upload, X, Image, Loader2,
} from 'lucide-react';

// ─── Auth guard ──────────────────────────────────────────────────────────────
function useAdminAuth() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) { setReady(true); return; }
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) navigate('/admin/login');
      else setReady(true);
    });
  }, [navigate]);

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate('/admin/login');
  };

  return { ready, signOut };
}

// ─── Image upload helper ──────────────────────────────────────────────────────
async function uploadImage(file: File, bucket: string, folder: string): Promise<string> {
  const ext = file.name.split('.').pop();
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

// ─── Single image uploader (for recycler logos) ───────────────────────────────
function LogoUploader({
  currentUrl,
  onChange,
}: {
  currentUrl: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return; }
    if (file.size > 2 * 1024 * 1024) { toast.error('Logo must be under 2 MB'); return; }
    setUploading(true);
    try {
      const url = await uploadImage(file, 'recycler-logos', 'logos');
      onChange(url);
      toast.success('Logo uploaded');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      toast.error(`Upload failed: ${msg}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground block mb-1.5">Logo</label>
      <div className="flex items-center gap-3">
        {/* Preview */}
        <div className="h-16 w-16 rounded-xl border border-border/60 bg-muted overflow-hidden shrink-0 flex items-center justify-center">
          {currentUrl ? (
            <img src={currentUrl} alt="Logo" className="h-full w-full object-contain p-1" />
          ) : (
            <Image className="h-6 w-6 text-muted-foreground/40" />
          )}
        </div>
        <div className="flex flex-col gap-2 min-w-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-xs"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? <><Loader2 className="h-3 w-3 mr-1.5 animate-spin" />Uploading...</> : <><Upload className="h-3 w-3 mr-1.5" />Upload logo</>}
          </Button>
          {currentUrl && (
            <button
              type="button"
              className="text-xs text-destructive hover:underline text-left"
              onClick={() => onChange('')}
            >
              Remove
            </button>
          )}
          <p className="text-[10px] text-muted-foreground">PNG, JPG, SVG · max 2 MB</p>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ''; }}
      />
    </div>
  );
}

// ─── Multi-photo uploader (for recycling spots) ───────────────────────────────
function PhotoUploader({
  urls,
  onChange,
}: {
  urls: string[];
  onChange: (urls: string[]) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList) => {
    const valid = Array.from(files).filter((f) => {
      if (!f.type.startsWith('image/')) { toast.error(`${f.name} is not an image`); return false; }
      if (f.size > 5 * 1024 * 1024) { toast.error(`${f.name} exceeds 5 MB`); return false; }
      return true;
    });
    if (!valid.length) return;
    if (urls.length + valid.length > 6) { toast.error('Maximum 6 photos allowed'); return; }
    setUploading(true);
    try {
      const uploaded = await Promise.all(valid.map((f) => uploadImage(f, 'spot-photos', 'spots')));
      onChange([...urls, ...uploaded]);
      toast.success(`${uploaded.length} photo${uploaded.length > 1 ? 's' : ''} uploaded`);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      toast.error(`Upload failed: ${msg}`);
    } finally {
      setUploading(false);
    }
  };

  const remove = (i: number) => onChange(urls.filter((_, idx) => idx !== i));

  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground block mb-1.5">
        Photos <span className="text-muted-foreground/60">({urls.length}/6)</span>
      </label>
      <div className="grid grid-cols-3 gap-2">
        {urls.map((url, i) => (
          <div key={url} className="relative aspect-square rounded-lg overflow-hidden border border-border/60 bg-muted group">
            <img src={url} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => remove(i)}
              className="absolute top-1 right-1 p-0.5 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="h-3 w-3" />
            </button>
            {i === 0 && (
              <span className="absolute bottom-1 left-1 text-[9px] font-bold bg-black/50 text-white px-1.5 py-0.5 rounded">
                COVER
              </span>
            )}
          </div>
        ))}

        {urls.length < 6 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="aspect-square rounded-lg border-2 border-dashed border-border/60 bg-muted/30 flex flex-col items-center justify-center gap-1 hover:bg-muted/60 transition-colors disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-5 w-5 text-muted-foreground animate-spin" />
            ) : (
              <>
                <Upload className="h-4 w-4 text-muted-foreground/60" />
                <span className="text-[10px] text-muted-foreground/60">Add photo</span>
              </>
            )}
          </button>
        )}
      </div>
      <p className="text-[10px] text-muted-foreground mt-1.5">PNG, JPG · max 5 MB each · first photo is the cover</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => { if (e.target.files?.length) handleFiles(e.target.files); e.target.value = ''; }}
      />
    </div>
  );
}

// ─── Spot form modal ──────────────────────────────────────────────────────────
function SpotModal({ spot, onClose }: { spot?: RecyclingSpot | null; onClose: () => void }) {
  const upsert = useUpsertSpot();
  const [form, setForm] = useState<Partial<RecyclingSpot>>(spot ?? {
    name: '', address: '', description: '', phone: '', website: '',
    opening_hours: '', latitude: 0, longitude: 0,
    photo_urls: [], materials: [], is_approved: false, is_active: true,
  });

  const set = (k: keyof RecyclingSpot, v: unknown) => setForm((f) => ({ ...f, [k]: v }));
  const toggleMat = (m: string) => set('materials', form.materials?.includes(m) ? form.materials.filter((x) => x !== m) : [...(form.materials ?? []), m]);

  const save = async () => {
    if (!form.name) { toast.error('Name is required'); return; }
    if (!form.latitude || !form.longitude) { toast.error('Latitude and longitude are required'); return; }
    try {
      await upsert.mutateAsync(form);
      toast.success(spot ? 'Spot updated!' : 'Spot added!');
      onClose();
    } catch { toast.error('Save failed'); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-card rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4">
        <h2 className="text-lg font-bold">{spot ? 'Edit Spot' : 'Add New Spot'}</h2>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-muted-foreground">Name *</label>
            <Input value={form.name ?? ''} onChange={(e) => set('name', e.target.value)} className="mt-1" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-muted-foreground">Address</label>
            <Input value={form.address ?? ''} onChange={(e) => set('address', e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Latitude *</label>
            <Input type="number" step="any" value={form.latitude ?? ''} onChange={(e) => set('latitude', parseFloat(e.target.value))} className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Longitude *</label>
            <Input type="number" step="any" value={form.longitude ?? ''} onChange={(e) => set('longitude', parseFloat(e.target.value))} className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Phone</label>
            <Input value={form.phone ?? ''} onChange={(e) => set('phone', e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Opening Hours</label>
            <Input value={form.opening_hours ?? ''} onChange={(e) => set('opening_hours', e.target.value)} className="mt-1" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-muted-foreground">Website</label>
            <Input value={form.website ?? ''} onChange={(e) => set('website', e.target.value)} className="mt-1" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-muted-foreground">Description</label>
            <Textarea value={form.description ?? ''} onChange={(e) => set('description', e.target.value)} rows={2} className="mt-1" />
          </div>
        </div>

        {/* Photo uploader */}
        <PhotoUploader
          urls={form.photo_urls ?? []}
          onChange={(urls) => set('photo_urls', urls)}
        />

        <div>
          <label className="text-xs font-medium text-muted-foreground block mb-2">Materials</label>
          <div className="grid grid-cols-2 gap-1.5">
            {MATERIAL_TYPES.map((m) => (
              <label key={m} className="flex items-center gap-2 text-xs cursor-pointer">
                <Checkbox checked={(form.materials ?? []).includes(m)} onCheckedChange={() => toggleMat(m)} />
                {m}
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 pt-2">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <Checkbox checked={form.is_approved ?? false} onCheckedChange={(v) => set('is_approved', !!v)} />
            Approved
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <Checkbox checked={form.is_active ?? true} onCheckedChange={(v) => set('is_active', !!v)} />
            Active
          </label>
        </div>

        <div className="flex gap-3 pt-2">
          <Button onClick={save} disabled={upsert.isPending} className="flex-1">
            {upsert.isPending ? 'Saving...' : 'Save'}
          </Button>
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
        </div>
      </div>
    </div>
  );
}

// ─── Recycler form modal ──────────────────────────────────────────────────────
function RecyclerModal({ recycler, onClose }: { recycler?: PickupRecycler | null; onClose: () => void }) {
  const upsert = useUpsertRecycler();
  const [form, setForm] = useState<Partial<PickupRecycler>>(recycler ?? {
    name: '', description: '', phone: '', email: '', whatsapp: '',
    website: '', service_area: '', logo_url: '',
    materials: [], is_approved: false, is_active: true,
  });

  const set = (k: keyof PickupRecycler, v: unknown) => setForm((f) => ({ ...f, [k]: v }));
  const toggleMat = (m: string) => set('materials', form.materials?.includes(m) ? form.materials.filter((x) => x !== m) : [...(form.materials ?? []), m]);

  const save = async () => {
    if (!form.name) { toast.error('Name is required'); return; }
    if (!form.phone) { toast.error('Phone is required'); return; }
    try {
      await upsert.mutateAsync(form);
      toast.success(recycler ? 'Recycler updated!' : 'Recycler added!');
      onClose();
    } catch { toast.error('Save failed'); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-card rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4">
        <h2 className="text-lg font-bold">{recycler ? 'Edit Recycler' : 'Add New Recycler'}</h2>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-muted-foreground">Name *</label>
            <Input value={form.name ?? ''} onChange={(e) => set('name', e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Phone *</label>
            <Input value={form.phone ?? ''} onChange={(e) => set('phone', e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">WhatsApp</label>
            <Input value={form.whatsapp ?? ''} onChange={(e) => set('whatsapp', e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Email</label>
            <Input value={form.email ?? ''} onChange={(e) => set('email', e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Website</label>
            <Input value={form.website ?? ''} onChange={(e) => set('website', e.target.value)} className="mt-1" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-muted-foreground">Service Area</label>
            <Input value={form.service_area ?? ''} onChange={(e) => set('service_area', e.target.value)} className="mt-1" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-muted-foreground">Description</label>
            <Textarea value={form.description ?? ''} onChange={(e) => set('description', e.target.value)} rows={2} className="mt-1" />
          </div>
        </div>

        {/* Logo uploader */}
        <LogoUploader
          currentUrl={form.logo_url ?? ''}
          onChange={(url) => set('logo_url', url)}
        />

        <div>
          <label className="text-xs font-medium text-muted-foreground block mb-2">Materials</label>
          <div className="grid grid-cols-2 gap-1.5">
            {MATERIAL_TYPES.map((m) => (
              <label key={m} className="flex items-center gap-2 text-xs cursor-pointer">
                <Checkbox checked={(form.materials ?? []).includes(m)} onCheckedChange={() => toggleMat(m)} />
                {m}
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 pt-2">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <Checkbox checked={form.is_approved ?? false} onCheckedChange={(v) => set('is_approved', !!v)} />
            Approved
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <Checkbox checked={form.is_active ?? true} onCheckedChange={(v) => set('is_active', !!v)} />
            Active
          </label>
        </div>

        <div className="flex gap-3 pt-2">
          <Button onClick={save} disabled={upsert.isPending} className="flex-1">
            {upsert.isPending ? 'Saving...' : 'Save'}
          </Button>
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
        </div>
      </div>
    </div>
  );
}

// ─── Main dashboard ───────────────────────────────────────────────────────────
type Tab = 'spots' | 'recyclers' | 'pending';

export default function AdminDashboard() {
  const { ready, signOut } = useAdminAuth();
  const [tab, setTab] = useState<Tab>('spots');
  const [spotModal, setSpotModal] = useState<RecyclingSpot | null | 'new'>(null);
  const [recyclerModal, setRecyclerModal] = useState<PickupRecycler | null | 'new'>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ type: 'spot' | 'recycler'; id: string } | null>(null);

  const { data: spots = [], isLoading: spotsLoading } = useAdminSpots();
  const { data: recyclers = [], isLoading: recyclersLoading } = useAdminRecyclers();
  const deleteSpot = useDeleteSpot();
  const deleteRecycler = useDeleteRecycler();
  const upsertSpot = useUpsertSpot();
  const upsertRecycler = useUpsertRecycler();

  const pendingSpots = spots.filter((s) => !s.is_approved);
  const pendingRecyclers = recyclers.filter((r) => !r.is_approved);

  if (!ready) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-muted-foreground">Loading...</div>
    </div>
  );

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    try {
      if (confirmDelete.type === 'spot') await deleteSpot.mutateAsync(confirmDelete.id);
      else await deleteRecycler.mutateAsync(confirmDelete.id);
      toast.success('Deleted');
    } catch { toast.error('Delete failed'); }
    setConfirmDelete(null);
  };

  const approveSpot = async (id: string) => {
    await upsertSpot.mutateAsync({ id, is_approved: true });
    toast.success('Spot approved!');
  };
  const approveRecycler = async (id: string) => {
    await upsertRecycler.mutateAsync({ id, is_approved: true });
    toast.success('Recycler approved!');
  };
  const toggleSpotActive = async (spot: RecyclingSpot) => {
    await upsertSpot.mutateAsync({ id: spot.id, is_active: !spot.is_active });
  };
  const toggleRecyclerActive = async (r: PickupRecycler) => {
    await upsertRecycler.mutateAsync({ id: r.id, is_active: !r.is_active });
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-56 border-r bg-card flex flex-col shrink-0 hidden md:flex">
        <div className="p-5 border-b">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <span className="font-bold text-foreground">Green pages Admin</span>
          </div>
          <a
            href="/"
            className="mt-3 flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <Home className="h-3.5 w-3.5" />
            Back to site
          </a>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {([
            { id: 'spots', label: 'Recycling Spots', icon: MapPin, count: spots.length },
            { id: 'recyclers', label: 'Pickup Recyclers', icon: Truck, count: recyclers.length },
            { id: 'pending', label: 'Pending', icon: Clock, count: pendingSpots.length + pendingRecyclers.length },
          ] as const).map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              <span className="flex items-center gap-2"><Icon className="h-4 w-4" />{label}</span>
              <span className={`text-xs rounded-full px-1.5 py-0.5 ${tab === id ? 'bg-white/20' : 'bg-muted text-muted-foreground'}`}>{count}</span>
            </button>
          ))}
        </nav>
        <div className="p-3 border-t">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground" onClick={signOut}>
            <LogOut className="h-4 w-4 mr-2" />Sign Out
          </Button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b bg-card">
          <a href="/" className="font-bold text-foreground flex items-center gap-1.5">
            <Home className="h-4 w-4 text-primary" />
            Green Pages Admin
          </a>
          <Button variant="ghost" size="sm" onClick={signOut}><LogOut className="h-4 w-4" /></Button>
        </header>
        {/* Mobile tab bar */}
        <div className="md:hidden flex border-b bg-card">
          {(['spots', 'recyclers', 'pending'] as Tab[]).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`flex-1 py-2.5 text-xs font-medium capitalize transition-colors ${tab === t ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground'}`}>
              {t}{t === 'pending' && (pendingSpots.length + pendingRecyclers.length > 0) && <span className="ml-1 text-destructive">({pendingSpots.length + pendingRecyclers.length})</span>}
            </button>
          ))}
        </div>

        <div className="flex-1 p-4 md:p-6 overflow-auto">

          {/* ── Spots tab ── */}
          {tab === 'spots' && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <h1 className="text-xl font-bold text-foreground">Recycling Spots</h1>
                <Button onClick={() => setSpotModal('new')} size="sm"><Plus className="h-4 w-4 mr-1.5" />Add Spot</Button>
              </div>
              {spotsLoading ? <p className="text-muted-foreground">Loading...</p> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground text-xs">
                        <th className="pb-2 pr-3 font-medium">Name</th>
                        <th className="pb-2 pr-3 font-medium hidden sm:table-cell">Address</th>
                        <th className="pb-2 pr-3 font-medium hidden md:table-cell">Photos</th>
                        <th className="pb-2 pr-3 font-medium">Status</th>
                        <th className="pb-2 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {spots.map((spot) => (
                        <tr key={spot.id} className="hover:bg-muted/40 transition-colors">
                          <td className="py-3 pr-3 font-medium text-foreground">{spot.name}</td>
                          <td className="py-3 pr-3 text-muted-foreground hidden sm:table-cell max-w-[180px] truncate">{spot.address ?? '—'}</td>
                          <td className="py-3 pr-3 hidden md:table-cell">
                            {spot.photo_urls && spot.photo_urls.length > 0 ? (
                              <div className="flex items-center gap-1.5">
                                <img src={spot.photo_urls[0]} alt="" className="h-8 w-8 rounded object-cover border" />
                                {spot.photo_urls.length > 1 && (
                                  <span className="text-xs text-muted-foreground">+{spot.photo_urls.length - 1}</span>
                                )}
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground/50">No photos</span>
                            )}
                          </td>
                          <td className="py-3 pr-3">
                            <div className="flex gap-1.5 flex-wrap">
                              <Badge variant={spot.is_approved ? 'default' : 'secondary'} className="text-xs">
                                {spot.is_approved ? 'Approved' : 'Pending'}
                              </Badge>
                              <Badge variant={spot.is_active ? 'outline' : 'destructive'} className="text-xs">
                                {spot.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                            </div>
                          </td>
                          <td className="py-3">
                            <div className="flex gap-1 justify-end">
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toggleSpotActive(spot)} title={spot.is_active ? 'Deactivate' : 'Activate'}>
                                {spot.is_active ? <ToggleRight className="h-4 w-4 text-primary" /> : <ToggleLeft className="h-4 w-4 text-muted-foreground" />}
                              </Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setSpotModal(spot)}><Pencil className="h-3.5 w-3.5" /></Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => setConfirmDelete({ type: 'spot', id: spot.id })}><Trash2 className="h-3.5 w-3.5" /></Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {spots.length === 0 && <p className="text-center py-8 text-muted-foreground">No spots yet. Add one!</p>}
                </div>
              )}
            </div>
          )}

          {/* ── Recyclers tab ── */}
          {tab === 'recyclers' && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <h1 className="text-xl font-bold text-foreground">Pickup Recyclers</h1>
                <Button onClick={() => setRecyclerModal('new')} size="sm"><Plus className="h-4 w-4 mr-1.5" />Add Recycler</Button>
              </div>
              {recyclersLoading ? <p className="text-muted-foreground">Loading...</p> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground text-xs">
                        <th className="pb-2 pr-3 font-medium">Name</th>
                        <th className="pb-2 pr-3 font-medium hidden sm:table-cell">Service Area</th>
                        <th className="pb-2 pr-3 font-medium hidden md:table-cell">Logo</th>
                        <th className="pb-2 pr-3 font-medium">Status</th>
                        <th className="pb-2 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {recyclers.map((r) => (
                        <tr key={r.id} className="hover:bg-muted/40 transition-colors">
                          <td className="py-3 pr-3 font-medium text-foreground">{r.name}</td>
                          <td className="py-3 pr-3 text-muted-foreground hidden sm:table-cell max-w-[180px] truncate">{r.service_area ?? '—'}</td>
                          <td className="py-3 pr-3 hidden md:table-cell">
                            {r.logo_url ? (
                              <img src={r.logo_url} alt="" className="h-8 w-8 rounded-lg object-contain border p-0.5 bg-muted" />
                            ) : (
                              <span className="text-xs text-muted-foreground/50">No logo</span>
                            )}
                          </td>
                          <td className="py-3 pr-3">
                            <div className="flex gap-1.5 flex-wrap">
                              <Badge variant={r.is_approved ? 'default' : 'secondary'} className="text-xs">
                                {r.is_approved ? 'Approved' : 'Pending'}
                              </Badge>
                              <Badge variant={r.is_active ? 'outline' : 'destructive'} className="text-xs">
                                {r.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                            </div>
                          </td>
                          <td className="py-3">
                            <div className="flex gap-1 justify-end">
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toggleRecyclerActive(r)} title={r.is_active ? 'Deactivate' : 'Activate'}>
                                {r.is_active ? <ToggleRight className="h-4 w-4 text-primary" /> : <ToggleLeft className="h-4 w-4 text-muted-foreground" />}
                              </Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setRecyclerModal(r)}><Pencil className="h-3.5 w-3.5" /></Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => setConfirmDelete({ type: 'recycler', id: r.id })}><Trash2 className="h-3.5 w-3.5" /></Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {recyclers.length === 0 && <p className="text-center py-8 text-muted-foreground">No recyclers yet.</p>}
                </div>
              )}
            </div>
          )}

          {/* ── Pending tab ── */}
          {tab === 'pending' && (
            <div className="space-y-8">
              <h1 className="text-xl font-bold text-foreground">Pending Submissions</h1>

              {/* Pending spots */}
              <div>
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-2">
                  <MapPin className="h-4 w-4" /> Spots ({pendingSpots.length})
                </h2>
                {pendingSpots.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No pending spots.</p>
                ) : (
                  <div className="space-y-3">
                    {pendingSpots.map((spot) => (
                      <div key={spot.id} className="bg-card border rounded-xl p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground">{spot.name}</p>
                            {spot.address && <p className="text-sm text-muted-foreground truncate">{spot.address}</p>}
                            {spot.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{spot.description}</p>}
                            {spot.materials && spot.materials.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {spot.materials.slice(0, 4).map((m) => (
                                  <span key={m} className="text-xs bg-primary/10 text-primary rounded-full px-2 py-0.5">{m}</span>
                                ))}
                                {spot.materials.length > 4 && <span className="text-xs text-muted-foreground">+{spot.materials.length - 4} more</span>}
                              </div>
                            )}
                            {spot.submitted_by_name && <p className="text-xs text-muted-foreground mt-2">Submitted by: {spot.submitted_by_name} {spot.submitted_by_email ? `(${spot.submitted_by_email})` : ''}</p>}
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <Button size="sm" onClick={() => approveSpot(spot.id)} className="bg-primary hover:bg-primary/90">
                              <CheckCheck className="h-3.5 w-3.5 mr-1" />Approve
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => setConfirmDelete({ type: 'spot', id: spot.id })}>
                              <XCircle className="h-3.5 w-3.5 mr-1" />Reject
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pending recyclers */}
              <div>
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-2">
                  <Truck className="h-4 w-4" /> Pickup Recyclers ({pendingRecyclers.length})
                </h2>
                {pendingRecyclers.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No pending recyclers.</p>
                ) : (
                  <div className="space-y-3">
                    {pendingRecyclers.map((r) => (
                      <div key={r.id} className="bg-card border rounded-xl p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground">{r.name}</p>
                            {r.phone && <p className="text-sm text-muted-foreground">{r.phone}</p>}
                            {r.service_area && <p className="text-xs text-muted-foreground">{r.service_area}</p>}
                            {r.submitted_by_name && <p className="text-xs text-muted-foreground mt-2">Submitted by: {r.submitted_by_name}</p>}
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <Button size="sm" onClick={() => approveRecycler(r.id)} className="bg-primary hover:bg-primary/90">
                              <CheckCheck className="h-3.5 w-3.5 mr-1" />Approve
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => setConfirmDelete({ type: 'recycler', id: r.id })}>
                              <XCircle className="h-3.5 w-3.5 mr-1" />Reject
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Modals */}
      {spotModal && (
        <SpotModal
          spot={spotModal === 'new' ? null : spotModal}
          onClose={() => setSpotModal(null)}
        />
      )}
      {recyclerModal && (
        <RecyclerModal
          recycler={recyclerModal === 'new' ? null : recyclerModal}
          onClose={() => setRecyclerModal(null)}
        />
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-card rounded-xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="font-bold text-foreground text-lg">Are you sure?</h3>
            <p className="text-muted-foreground text-sm mt-2">This will permanently delete this {confirmDelete.type}. This cannot be undone.</p>
            <div className="flex gap-3 mt-5">
              <Button variant="destructive" className="flex-1" onClick={handleDeleteConfirm}>Delete</Button>
              <Button variant="outline" className="flex-1" onClick={() => setConfirmDelete(null)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
