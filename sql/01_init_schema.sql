create extension if not exists "pgcrypto";

-- Users table
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  mobile text unique not null,
  full_name text,
  password_hash text,
  role text not null default 'FARMER',
  created_at timestamptz default now()
);

-- Farmer profile
create table if not exists farmer_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  farm_name text,
  address text,
  lat double precision,
  lng double precision,
  status text default 'PENDING',
  assigned_technician_id uuid references users(id),
  created_at timestamptz default now()
);

-- Ponds
create table if not exists ponds (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references farmer_profiles(id) on delete cascade,
  name text not null,
  type text,
  boundary_geojson jsonb,
  area_sq_meters double precision,
  status text default 'PREPARED',
  created_at timestamptz default now()
);

-- Pond data
create table if not exists pond_data (
  id uuid primary key default gen_random_uuid(),
  pond_id uuid references ponds(id) on delete cascade,
  ph double precision,
  dissolved_oxygen double precision,
  temperature double precision,
  extras jsonb,
  created_at timestamptz default now()
);

-- Orders
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid references farmer_profiles(id) on delete cascade,
  items jsonb not null,
  desired_delivery_date date,
  status text default 'PENDING',
  created_at timestamptz default now()
);

-- Visit reports
create table if not exists visit_reports (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid references farmer_profiles(id) on delete cascade,
  pond_id uuid references ponds(id) on delete cascade,
  water_parameters jsonb,
  fcr jsonb,
  notes text,
  attachments jsonb,
  created_at timestamptz default now()
);

-- Indexes
create index if not exists idx_users_mobile on users(mobile);
create index if not exists idx_farmer_profiles_status on farmer_profiles(status);
create index if not exists idx_ponds_owner on ponds(owner_id);
create index if not exists idx_pond_data_pond on pond_data(pond_id);
create index if not exists idx_orders_farmer on orders(farmer_id);
create index if not exists idx_visit_reports_farmer on visit_reports(farmer_id);
