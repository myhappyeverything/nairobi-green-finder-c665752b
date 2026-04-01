import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { RecyclingSpot, PickupRecycler } from '@/lib/constants';
import { mockSpots, mockRecyclers } from '@/lib/mockData';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export function useLandingStats() {
  return useQuery<{ spots: number; recyclers: number }>({
    queryKey: ['landing-stats'],
    queryFn: async () => {
      if (!isSupabaseConfigured) {
        return { spots: mockSpots.length, recyclers: mockRecyclers.length };
      }

      const [{ count: spotsCount, error: spotsError }, { count: recyclersCount, error: recyclersError }] =
        await Promise.all([
          supabase
            .from('recycling_spots')
            .select('id', { count: 'exact', head: true })
            .eq('is_approved', true)
            .eq('is_active', true),
          supabase
            .from('pickup_recyclers')
            .select('id', { count: 'exact', head: true })
            .eq('is_approved', true)
            .eq('is_active', true),
        ]);

      if (spotsError) throw spotsError;
      if (recyclersError) throw recyclersError;

      return {
        spots: spotsCount ?? 0,
        recyclers: recyclersCount ?? 0,
      };
    },
    staleTime: 60_000,
  });
}

// ─── Public queries (approved + active only) ───────────────────────────────

export function useRecyclingSpots() {
  return useQuery<RecyclingSpot[]>({
    queryKey: ['recycling-spots'],
    queryFn: async () => {
      if (!isSupabaseConfigured) return mockSpots;
      const { data, error } = await supabase
        .from('recycling_spots')
        .select('*')
        .eq('is_approved', true)
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as RecyclingSpot[];
    },
  });
}

export function usePickupRecyclers() {
  return useQuery<PickupRecycler[]>({
    queryKey: ['pickup-recyclers'],
    queryFn: async () => {
      if (!isSupabaseConfigured) return mockRecyclers;
      const { data, error } = await supabase
        .from('pickup_recyclers')
        .select('*')
        .eq('is_approved', true)
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as PickupRecycler[];
    },
  });
}

// ─── Public submit mutations ────────────────────────────────────────────────

export function useSubmitSpot() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Omit<RecyclingSpot, 'id' | 'created_at' | 'is_approved' | 'is_active'>) => {
      if (!isSupabaseConfigured) {
        await new Promise((r) => setTimeout(r, 600));
        return;
      }
      const { error } = await supabase.from('recycling_spots').insert({
        ...payload,
        is_approved: false,
        is_active: true,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['recycling-spots'] }),
  });
}

export function useSubmitRecycler() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Omit<PickupRecycler, 'id' | 'created_at' | 'is_approved' | 'is_active'>) => {
      if (!isSupabaseConfigured) {
        await new Promise((r) => setTimeout(r, 600));
        return;
      }
      const { error } = await supabase.from('pickup_recyclers').insert({
        ...payload,
        is_approved: false,
        is_active: true,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['pickup-recyclers'] }),
  });
}

// ─── Admin queries (all rows) ───────────────────────────────────────────────

export function useAdminSpots() {
  return useQuery<RecyclingSpot[]>({
    queryKey: ['admin-spots'],
    queryFn: async () => {
      if (!isSupabaseConfigured) return mockSpots;
      const { data, error } = await supabase
        .from('recycling_spots')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as RecyclingSpot[];
    },
  });
}

export function useAdminRecyclers() {
  return useQuery<PickupRecycler[]>({
    queryKey: ['admin-recyclers'],
    queryFn: async () => {
      if (!isSupabaseConfigured) return mockRecyclers;
      const { data, error } = await supabase
        .from('pickup_recyclers')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as PickupRecycler[];
    },
  });
}

// ─── Admin mutations ────────────────────────────────────────────────────────

export function useUpsertSpot() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (spot: Partial<RecyclingSpot> & { id?: string }) => {
      if (!isSupabaseConfigured) return;
      const { error } = spot.id
        ? await supabase.from('recycling_spots').update(spot).eq('id', spot.id)
        : await supabase.from('recycling_spots').insert({ ...spot, is_approved: false, is_active: true });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-spots'] });
      qc.invalidateQueries({ queryKey: ['recycling-spots'] });
    },
  });
}

export function useDeleteSpot() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!isSupabaseConfigured) return;
      const { error } = await supabase.from('recycling_spots').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-spots'] });
      qc.invalidateQueries({ queryKey: ['recycling-spots'] });
    },
  });
}

export function useUpsertRecycler() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (r: Partial<PickupRecycler> & { id?: string }) => {
      if (!isSupabaseConfigured) return;
      const { error } = r.id
        ? await supabase.from('pickup_recyclers').update(r).eq('id', r.id)
        : await supabase.from('pickup_recyclers').insert({ ...r, is_approved: false, is_active: true });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-recyclers'] });
      qc.invalidateQueries({ queryKey: ['pickup-recyclers'] });
    },
  });
}

export function useDeleteRecycler() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!isSupabaseConfigured) return;
      const { error } = await supabase.from('pickup_recyclers').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-recyclers'] });
      qc.invalidateQueries({ queryKey: ['pickup-recyclers'] });
    },
  });
}
