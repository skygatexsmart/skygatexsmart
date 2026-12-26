-- Sky GateX Smart Business — Stage 17 Core Schema, RBAC & RLS
create extension if not exists "pgcrypto";

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  legal_name text not null,
  trade_license_no text,
  trn text,
  emirate text,
  currency text not null default 'AED',
  created_at timestamptz not null default now()
);

create table if not exists public.company_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('Owner', 'Admin', 'Accountant', 'Project Manager', 'Viewer')),
  created_at timestamptz not null default now(),
  unique (company_id, user_id)
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null,
  trn text,
  email text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  code text not null,
  name text not null,
  status text not null default 'Draft',
  contract_value numeric(14,2) not null default 0,
  approved_variations numeric(14,2) not null default 0,
  estimated_cost numeric(14,2) not null default 0,
  actual_direct_cost numeric(14,2) not null default 0,
  recognized_revenue numeric(14,2) not null default 0,
  invoiced_amount numeric(14,2) not null default 0,
  collected_amount numeric(14,2) not null default 0,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  number text not null,
  invoice_type text not null default 'Standard',
  status text not null default 'Draft',
  grand_total numeric(14,2) not null default 0,
  amount_paid numeric(14,2) not null default 0,
  due_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  supplier text not null,
  category text not null,
  amount_before_vat numeric(14,2) not null default 0,
  vat_amount numeric(14,2) not null default 0,
  vat_review_status text not null default 'Needs review',
  amount_paid numeric(14,2) not null default 0,
  receipt_path text,
  due_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  direction text not null check (direction in ('Incoming', 'Outgoing')),
  target_type text not null check (target_type in ('invoice', 'expense', 'project')),
  target_id uuid,
  amount numeric(14,2) not null check (amount > 0),
  method text not null,
  reference text,
  status text not null default 'Cleared',
  payment_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  role text not null,
  module text not null,
  action text not null,
  created_at timestamptz not null default now()
);

-- RBAC helper functions
create or replace function public.is_company_member(target_company uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.company_members cm
    where cm.company_id = target_company
      and cm.user_id = auth.uid()
  );
$$;

create or replace function public.has_company_role(target_company uuid, allowed_roles text[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.company_members cm
    where cm.company_id = target_company
      and cm.user_id = auth.uid()
      and cm.role = any(allowed_roles)
  );
$$;

-- Enable RLS across tenant tables
alter table public.companies enable row level security;
alter table public.company_members enable row level security;
alter table public.customers enable row level security;
alter table public.projects enable row level security;
alter table public.invoices enable row level security;
alter table public.expenses enable row level security;
alter table public.payments enable row level security;
alter table public.audit_logs enable row level security;

-- Read policies for members
create policy "members_read_companies" on public.companies
  for select using (public.is_company_member(id));

create policy "members_read_company_members" on public.company_members
  for select using (public.is_company_member(company_id));

create policy "owners_admins_manage_members" on public.company_members
  for all using (public.has_company_role(company_id, array['Owner', 'Admin']))
  with check (public.has_company_role(company_id, array['Owner', 'Admin']));

create policy "members_read_customers" on public.customers
  for select using (public.is_company_member(company_id));
create policy "writers_manage_customers" on public.customers
  for all using (public.has_company_role(company_id, array['Owner', 'Admin', 'Accountant']))
  with check (public.has_company_role(company_id, array['Owner', 'Admin', 'Accountant']));

create policy "members_read_projects" on public.projects
  for select using (public.is_company_member(company_id));
create policy "pm_writers_manage_projects" on public.projects
  for all using (public.has_company_role(company_id, array['Owner', 'Admin', 'Project Manager']))
  with check (public.has_company_role(company_id, array['Owner', 'Admin', 'Project Manager']));

create policy "members_read_invoices" on public.invoices
  for select using (public.is_company_member(company_id));
create policy "accountants_manage_invoices" on public.invoices
  for all using (public.has_company_role(company_id, array['Owner', 'Admin', 'Accountant']))
  with check (public.has_company_role(company_id, array['Owner', 'Admin', 'Accountant']));

create policy "members_read_expenses" on public.expenses
  for select using (public.is_company_member(company_id));
create policy "accountants_manage_expenses" on public.expenses
  for all using (public.has_company_role(company_id, array['Owner', 'Admin', 'Accountant', 'Project Manager']))
  with check (public.has_company_role(company_id, array['Owner', 'Admin', 'Accountant', 'Project Manager']));

create policy "members_read_payments" on public.payments
  for select using (public.is_company_member(company_id));
create policy "accountants_manage_payments" on public.payments
  for all using (public.has_company_role(company_id, array['Owner', 'Admin', 'Accountant']))
  with check (public.has_company_role(company_id, array['Owner', 'Admin', 'Accountant']));

create policy "members_read_audit_logs" on public.audit_logs
  for select using (public.is_company_member(company_id));
create policy "members_insert_audit_logs" on public.audit_logs
  for insert with check (public.is_company_member(company_id));

-- Private receipts bucket policies (expects bucket 'receipts' with public = false)
insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', false)
on conflict (id) do nothing;

create policy "receipts_member_select" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'receipts'
    and public.is_company_member((storage.foldername(name))[1]::uuid)
  );

create policy "receipts_member_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'receipts'
    and public.is_company_member((storage.foldername(name))[1]::uuid)
  );