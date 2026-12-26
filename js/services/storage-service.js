import { getSupabaseClient } from './supabase-client.js';

const RECEIPTS_BUCKET = 'receipts';
const MAX_RECEIPT_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf'
]);

function sanitizeStorageFilename(filename) {
  return String(filename || 'receipt')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 120);
}

export async function uploadReceipt({ companyId, expenseId, file }) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured; using local session preview.' };
  }
  if (!companyId || !expenseId || !file) {
    return { ok: false, error: 'Company ID, expense ID, and file are required.' };
  }
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return { ok: false, error: 'Unsupported receipt format. Use JPG, PNG, WebP, or PDF.' };
  }
  if (file.size > MAX_RECEIPT_BYTES) {
    return { ok: false, error: 'Receipt exceeds the 10 MB size limit.' };
  }

  const safeName = sanitizeStorageFilename(file.name);
  const objectPath = `${companyId}/${expenseId}/${Date.now()}-${safeName}`;

  const { data, error } = await supabase.storage
    .from(RECEIPTS_BUCKET)
    .upload(objectPath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type
    });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, path: data.path };
}

export async function getSignedReceiptUrl(objectPath, expiresInSeconds = 300) {
  const supabase = getSupabaseClient();
  if (!supabase || !objectPath) {
    return { ok: false, error: 'Storage client or path unavailable.' };
  }

  const { data, error } = await supabase.storage
    .from(RECEIPTS_BUCKET)
    .createSignedUrl(objectPath, expiresInSeconds);

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, signedUrl: data.signedUrl };
}