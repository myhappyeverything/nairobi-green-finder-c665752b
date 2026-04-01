-- ============================================================
-- RecycleMe — Supabase Schema
-- Paste this into the Supabase SQL Editor and run it.
-- Safe to re-run: policies are dropped before recreate.
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ────────────────────────────────────────────────────────────
-- Table: recycling_spots
-- ────────────────────────────────────────────────────────────
create table if not exists recycling_spots (
  id                  uuid primary key default uuid_generate_v4(),
  name                text not null,
  description         text,
  latitude            float8 not null,
  longitude           float8 not null,
  address             text,
  phone               text,
  website             text,
  opening_hours       text,
  photo_urls          text[],
  materials           text[],
  is_approved         boolean not null default false,
  is_active           boolean not null default true,
  submitted_by_name   text,
  submitted_by_email  text,
  created_at          timestamptz not null default now()
);

-- ────────────────────────────────────────────────────────────
-- Table: pickup_recyclers
-- ────────────────────────────────────────────────────────────
create table if not exists pickup_recyclers (
  id                  uuid primary key default uuid_generate_v4(),
  name                text not null,
  description         text,
  phone               text not null,
  email               text,
  website             text,
  whatsapp            text,
  logo_url            text,
  service_area        text,
  materials           text[],
  is_approved         boolean not null default false,
  is_active           boolean not null default true,
  submitted_by_name   text,
  submitted_by_email  text,
  created_at          timestamptz not null default now()
);

-- ────────────────────────────────────────────────────────────
-- Row Level Security — recycling_spots
-- ────────────────────────────────────────────────────────────
alter table recycling_spots enable row level security;

drop policy if exists "Public can read approved spots" on recycling_spots;
drop policy if exists "Public can submit spots" on recycling_spots;
drop policy if exists "Admins have full access to spots" on recycling_spots;

-- Public: read approved + active spots only
create policy "Public can read approved spots"
  on recycling_spots for select
  using (is_approved = true and is_active = true);

-- Public: insert (submit a spot — unapproved by default)
create policy "Public can submit spots"
  on recycling_spots for insert
  with check (is_approved = false);

-- Admins: anyone signed in (invite-only project — you only invite staff)
create policy "Admins have full access to spots"
  on recycling_spots for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ────────────────────────────────────────────────────────────
-- Row Level Security — pickup_recyclers
-- ────────────────────────────────────────────────────────────
alter table pickup_recyclers enable row level security;

drop policy if exists "Public can read approved recyclers" on pickup_recyclers;
drop policy if exists "Public can submit recyclers" on pickup_recyclers;
drop policy if exists "Admins have full access to recyclers" on pickup_recyclers;

create policy "Public can read approved recyclers"
  on pickup_recyclers for select
  using (is_approved = true and is_active = true);

create policy "Public can submit recyclers"
  on pickup_recyclers for insert
  with check (is_approved = false);

create policy "Admins have full access to recyclers"
  on pickup_recyclers for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ────────────────────────────────────────────────────────────
-- Storage bucket: recycling-images
-- ────────────────────────────────────────────────────────────
-- Run this separately in Supabase Dashboard > Storage, or use:
insert into storage.buckets (id, name, public)
values ('recycling-images', 'recycling-images', true)
on conflict do nothing;

drop policy if exists "Public can view recycling images" on storage.objects;
drop policy if exists "Authenticated users can upload images" on storage.objects;

-- Allow public read
create policy "Public can view recycling images"
  on storage.objects for select
  using (bucket_id = 'recycling-images');

-- Allow authenticated uploads
create policy "Authenticated users can upload images"
  on storage.objects for insert
  with check (bucket_id = 'recycling-images' and auth.role() = 'authenticated');

-- ────────────────────────────────────────────────────────────
-- Seed data (optional — remove if you want a clean start)
-- ────────────────────────────────────────────────────────────
insert into recycling_spots (name, description, latitude, longitude, address, phone, website, opening_hours, materials, is_approved, is_active) values
  ('TakaTaka Solutions - Westlands', 'Full-service recycling center accepting most household recyclables. Walk-in drop-off available during business hours.', -1.2673, 36.8112, 'Raphta Road, Westlands, Nairobi', '+254712345678', 'https://takatakasolutions.com', 'Mon-Fri 8:00-17:00, Sat 9:00-13:00', ARRAY['Plastic','Paper & Cardboard','Glass','Metal & Aluminium'], true, true),
  ('WEEE Centre - Karen', 'East Africa''s largest e-waste recycling facility. Accepts all electronics and appliances for safe disposal.', -1.3226, 36.7118, 'Bomas Road, Karen, Nairobi', '+254723456789', 'https://weeecentre.com', 'Mon-Fri 8:00-17:00', ARRAY['Electronics & E-Waste','Appliances','Batteries'], true, true),
  ('Mr. Green Africa - Industrial Area', 'Social enterprise recycling center focused on plastic and organic waste.', -1.3100, 36.8500, 'Enterprise Road, Industrial Area, Nairobi', '+254734567890', 'https://mrgreenafrica.com', 'Mon-Sat 7:00-18:00', ARRAY['Plastic','Organic & Compost','General Recyclables','Paper & Cardboard','Metal & Aluminium'], true, true),
  ('Kijani Recyclers - Kilimani', 'Community recycling point accepting glass, tins, and cardboard.', -1.2890, 36.7850, 'Argwings Kodhek Road, Kilimani, Nairobi', '+254745678901', null, 'Mon-Fri 9:00-16:00', ARRAY['Glass','Metal & Aluminium','Paper & Cardboard'], true, true),
  ('Eco Bora Hub - Eastlands', 'Recycling and upcycling center in Eastlands.', -1.2750, 36.8650, 'Jogoo Road, Eastlands, Nairobi', '+254756789012', null, 'Mon-Sat 8:00-17:00', ARRAY['Tyres & Rubber','Clothing & Textiles','General Recyclables'], true, true);

insert into pickup_recyclers (name, description, phone, email, website, whatsapp, service_area, materials, is_approved, is_active) values
  ('GreenCycle Pickups', 'We pick up recyclables from your doorstep across Nairobi. Schedule a free pickup via WhatsApp!', '+254700111222', 'hello@greencycle.co.ke', 'https://greencycle.co.ke', '+254700111222', 'Westlands, Parklands, Kilimani, Lavington', ARRAY['Plastic','Paper & Cardboard','Glass','Metal & Aluminium'], true, true),
  ('Taka Movers', 'Nairobi''s trusted e-waste collection service. We safely collect and recycle all electronics.', '+254700333444', 'info@takamovers.co.ke', null, '+254700333444', 'Karen, Langata, South B, South C', ARRAY['Electronics & E-Waste','Appliances','Batteries'], true, true),
  ('EcoCollect Kenya', 'Full-service recycling pickup covering most of Nairobi.', '+254700555666', 'collect@ecocollect.ke', 'https://ecocollect.ke', '+254700555666', 'CBD, Eastlands, Embakasi, Donholm', ARRAY['Plastic','Paper & Cardboard','Organic & Compost','Clothing & Textiles','General Recyclables'], true, true);
