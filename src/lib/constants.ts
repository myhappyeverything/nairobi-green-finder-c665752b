export const NAIROBI_CENTER = { lat: -1.2921, lng: 36.8219 };
export const DEFAULT_ZOOM = 13;
export const SEARCH_RADIUS_KM = 20;

export const MATERIAL_TYPES = [
  "Paper & Cardboard",
  "Plastic",
  "Glass",
  "Metal & Aluminium",
  "Electronics & E-Waste",
  "Appliances",
  "Clothing & Textiles",
  "Organic & Compost",
  "Tyres & Rubber",
  "Batteries",
  "Oil & Chemicals",
  "General Recyclables",
] as const;

export type MaterialType = (typeof MATERIAL_TYPES)[number];

export const MATERIAL_COLORS: Record<string, string> = {
  "Paper & Cardboard": "bg-amber-100 text-amber-800",
  "Plastic": "bg-blue-100 text-blue-800",
  "Glass": "bg-cyan-100 text-cyan-800",
  "Metal & Aluminium": "bg-slate-100 text-slate-800",
  "Electronics & E-Waste": "bg-purple-100 text-purple-800",
  "Appliances": "bg-indigo-100 text-indigo-800",
  "Clothing & Textiles": "bg-pink-100 text-pink-800",
  "Organic & Compost": "bg-green-100 text-green-800",
  "Tyres & Rubber": "bg-stone-100 text-stone-800",
  "Batteries": "bg-red-100 text-red-800",
  "Oil & Chemicals": "bg-orange-100 text-orange-800",
  "General Recyclables": "bg-emerald-100 text-emerald-800",
};

export interface RecyclingSpot {
  id: string;
  name: string;
  description: string | null;
  latitude: number;
  longitude: number;
  address: string | null;
  phone: string | null;
  website: string | null;
  opening_hours: string | null;
  photo_urls: string[] | null;
  materials: string[] | null;
  is_approved: boolean;
  is_active: boolean;
  submitted_by_name: string | null;
  submitted_by_email: string | null;
  created_at: string;
}

export interface PickupRecycler {
  id: string;
  name: string;
  description: string | null;
  phone: string;
  email: string | null;
  website: string | null;
  whatsapp: string | null;
  logo_url: string | null;
  service_area: string | null;
  materials: string[] | null;
  is_approved: boolean;
  is_active: boolean;
  submitted_by_name: string | null;
  submitted_by_email: string | null;
  created_at: string;
}

export function haversineDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function getDirectionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}
