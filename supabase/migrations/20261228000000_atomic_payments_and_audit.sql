-- Atomic payment allocation with row-level locking and audit trail
create or replace function public.record_payment_atomic(
  p_company_id uuid,
  p_direction text,
  p_target_type text,
  p_target_id uuid,
  p_amount numeric,
  p_method text,
  p_reference text default '',
  p_payment_date date default current_date
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_payment_id uuid;
  v_due numeric(14,2);
  v_actor_role text;
begin
  if p_amount is null or p_amount <= 0 then
    raise exception 'Payment amount must be greater than zero';
  end if;

  if not public.has_company_role(p_company_id, array['Owner', 'Admin', 'Accountant']) then
    raise exception 'Insufficient role permissions to post payments';
  end if;

  select role into v_actor_role
  from public.company_members
  where company_id = p_company_id and user_id = auth.uid()
  limit 1;

  if p_direction = 'Incoming' and p_target_type = 'invoice' and p_target_id is not null then
    select (grand_total - amount_paid) into v_due
    from public.invoices
    where id = p_target_id and company_id = p_company_id
    for update;

    if not found then
      raise exception 'Invoice not found in tenant scope';
    end if;
    if p_amount > v_due + 0.01 then
      raise exception 'Payment exceeds remaining invoice balance';
    end if;

    update public.invoices
    set
      amount_paid = amount_paid + p_amount,
      status = case
        when (grand_total - (amount_paid + p_amount)) <= 0.01 then 'Paid'
        else 'Partially Paid'
      end
    where id = p_target_id;
  elsif p_direction = 'Outgoing' and p_target_type = 'expense' and p_target_id is not null then
    select ((amount_before_vat + vat_amount) - amount_paid) into v_due
    from public.expenses
    where id = p_target_id and company_id = p_company_id
    for update;

    if not found then
      raise exception 'Expense not found in tenant scope';
    end if;
    if p_amount > v_due + 0.01 then
      raise exception 'Payment exceeds remaining expense balance';
    end if;

    update public.expenses
    set amount_paid = amount_paid + p_amount
    where id = p_target_id;
  end if;

  insert into public.payments (
    company_id, direction, target_type, target_id, amount, method, reference, status, payment_date
  ) values (
    p_company_id, p_direction, p_target_type, p_target_id, p_amount, p_method, coalesce(p_reference, ''), 'Cleared', p_payment_date
  )
  returning id into v_payment_id;

  insert into public.audit_logs (company_id, actor_user_id, role, module, action)
  values (
    p_company_id,
    auth.uid(),
    coalesce(v_actor_role, 'Accountant'),
    'Payments',
    format('Posted %s payment %s (%s)', p_direction, p_amount, p_method)
  );

  return v_payment_id;
end;
$$;