alter table public.companies
  add column if not exists trading_name text,
  add column if not exists category text,
  add column if not exists legal_structure text,
  add column if not exists licensing_authority text,
  add column if not exists address text,
  add column if not exists telephone text,
  add column if not exists email text,
  add column if not exists website text,
  add column if not exists financial_year text default 'Jan - Dec',
  add column if not exists vat_registered text default 'No',
  add column if not exists invoice_prefix text default 'INV-',
  add column if not exists quotation_prefix text default 'QTN-',
  add column if not exists logo_preview_url text,
  add column if not exists logo_file_name text;

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  preferences jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_preferences enable row level security;

drop policy if exists "users_manage_preferences" on public.user_preferences;
create policy "users_manage_preferences" on public.user_preferences
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update, delete on public.companies to authenticated;
grant select, insert, update, delete on public.company_members to authenticated;
grant select, insert, update, delete on public.user_preferences to authenticated;
grant usage on schema public to authenticated;

create or replace function public.create_company(p_payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  insert into public.companies (
    legal_name, trade_license_no, trn, emirate, currency,
    trading_name, category, legal_structure, licensing_authority,
    address, telephone, email, website, financial_year, vat_registered,
    invoice_prefix, quotation_prefix, logo_preview_url, logo_file_name
  ) values (
    p_payload->>'legalName', p_payload->>'tradeLicenceNumber', p_payload->>'trn',
    p_payload->>'emirate', coalesce(p_payload->>'currency', 'AED'),
    p_payload->>'tradingName', p_payload->>'category', p_payload->>'legalStructure',
    p_payload->>'licensingAuthority', p_payload->>'address', p_payload->>'telephone',
    p_payload->>'email', p_payload->>'website',
    coalesce(p_payload->>'financialYear', 'Jan - Dec'),
    coalesce(p_payload->>'vatRegistered', 'No'),
    coalesce(p_payload->>'invoicePrefix', 'INV-'),
    coalesce(p_payload->>'quotationPrefix', 'QTN-'),
    p_payload->>'logoPreviewUrl', p_payload->>'logoFileName'
  ) returning id into v_company_id;

  insert into public.company_members(company_id, user_id, role)
  values (v_company_id, auth.uid(), 'Owner');
  return v_company_id;
end;
$$;

grant execute on function public.create_company(jsonb) to authenticated;

create or replace function public.update_company(p_company_id uuid, p_payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_company_role(p_company_id, array['Owner', 'Admin']) then
    raise exception 'Insufficient company permissions';
  end if;
  update public.companies set
    legal_name = p_payload->>'legalName',
    trade_license_no = p_payload->>'tradeLicenceNumber',
    trn = p_payload->>'trn',
    emirate = p_payload->>'emirate',
    currency = coalesce(p_payload->>'currency', 'AED'),
    trading_name = p_payload->>'tradingName',
    category = p_payload->>'category',
    legal_structure = p_payload->>'legalStructure',
    licensing_authority = p_payload->>'licensingAuthority',
    address = p_payload->>'address',
    telephone = p_payload->>'telephone',
    email = p_payload->>'email',
    website = p_payload->>'website',
    financial_year = coalesce(p_payload->>'financialYear', 'Jan - Dec'),
    vat_registered = coalesce(p_payload->>'vatRegistered', 'No'),
    invoice_prefix = coalesce(p_payload->>'invoicePrefix', 'INV-'),
    quotation_prefix = coalesce(p_payload->>'quotationPrefix', 'QTN-'),
    logo_preview_url = p_payload->>'logoPreviewUrl',
    logo_file_name = p_payload->>'logoFileName'
  where id = p_company_id;
  return p_company_id;
end;
$$;

grant execute on function public.update_company(uuid, jsonb) to authenticated;
