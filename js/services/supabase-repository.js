import { getSupabaseClient, isSupabaseConfigured } from './supabase-client.js';
import { recordTelemetryEvent } from './telemetry-service.js';

export async function fetchTenantRows(table, companyId = '', fallbackRows = []) {
  if (!isSupabaseConfigured()) {
    return { source: 'demo', rows: fallbackRows };
  }
  const supabase = getSupabaseClient();
  let query = supabase.from(table).select('*').order('created_at', { ascending: false });
  if (companyId) {
    query = query.eq('company_id', companyId);
  }
  const { data, error } = await query;
  if (error) {
    recordTelemetryEvent('supabase_read_error', `${table}: ${error.message}`);
    return { source: 'demo_fallback', rows: fallbackRows, error: error.message };
  }
  return { source: 'supabase', rows: data || [] };
}

export async function upsertTenantRow(table, payload, fallbackFn) {
  if (!isSupabaseConfigured()) {
    return { source: 'demo', record: fallbackFn ? fallbackFn(payload) : payload };
  }
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from(table).upsert(payload).select().single();
  if (error) {
    recordTelemetryEvent('supabase_write_error', `${table}: ${error.message}`);
    return { ok: false, error: error.message };
  }
  return { ok: true, source: 'supabase', record: data };
}

export async function postPaymentAtomicRpc(params, fallbackFn) {
  if (!isSupabaseConfigured()) {
    return fallbackFn ? fallbackFn(params) : { ok: false, error: 'Supabase not configured.' };
  }
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('record_payment_atomic', {
    p_company_id: params.companyId,
    p_direction: params.direction,
    p_target_type: params.targetType,
    p_target_id: params.targetId || null,
    p_amount: params.amount,
    p_method: params.method,
    p_reference: params.reference || '',
    p_payment_date: params.date || new Date().toISOString().slice(0, 10)
  });
  if (error) {
    recordTelemetryEvent('payment_rpc_error', error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true, source: 'supabase', paymentId: data };
}