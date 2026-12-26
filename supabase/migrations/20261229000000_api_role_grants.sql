-- PostgREST role grants for the Sky GateX application.
-- Row-level security remains the tenant and authorization boundary.

grant usage on schema public to authenticated;

grant select, insert, update, delete on
  public.companies,
  public.company_members,
  public.customers,
  public.projects,
  public.invoices,
  public.expenses,
  public.payments,
  public.audit_logs
to authenticated;

grant execute on function public.record_payment_atomic(
  uuid,
  text,
  text,
  uuid,
  numeric,
  text,
  text,
  date
) to authenticated;
