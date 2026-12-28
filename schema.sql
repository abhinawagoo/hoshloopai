create table public.leads (
  id uuid primary key,
  created_at timestamptz not null default now(),
  name text, company text, email text, website text,
  industry text, size text, revenue text,
  priorities text[], challenge text, process text, tools text,
  booked boolean not null default false
);
alter table public.leads enable row level security; -- no public access
grant select, insert, update on public.leads to service_role;
