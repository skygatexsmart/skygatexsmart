import { getSupabaseClient, isSupabaseConfigured } from './supabase-client.js';

const REMEMBERED_EMAIL_KEY = 'skygatex_remembered_email';

function siteUrl(relativePath) {
  const base = `${window.location.origin}${window.location.pathname.replace(/\/pages\/[^/]*$/, '/')}`;
  return new URL(relativePath, base).toString();
}

function supabaseError(error, fallback) {
  return error?.message || fallback;
}

export function getRememberedEmail() {
  try {
    return window.localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

export function setRememberedEmail(email, enabled) {
  try {
    if (enabled && email) {
      window.localStorage.setItem(REMEMBERED_EMAIL_KEY, email.trim());
    } else {
      window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
    }
  } catch {
    // Ignore storage restrictions in private browsing modes.
  }
}

export async function login({ email, password, rememberEmail }) {
  setRememberedEmail(email, rememberEmail);
  if (!isSupabaseConfigured()) {
    return { ok: false, message: 'Supabase is not configured for this deployment.' };
  }
  const { data, error } = await getSupabaseClient().auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: supabaseError(error, 'Sign-in failed.') };
  return {
    ok: true,
    mode: 'supabase',
    session: data.session,
    message: 'Signed in successfully.'
  };
}

export async function register({ fullName, companyName, email, phone, password }) {
  if (!isSupabaseConfigured()) {
    return { ok: false, message: 'Supabase is not configured for this deployment.' };
  }
  const { data, error } = await getSupabaseClient().auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: siteUrl('pages/login.html'),
      data: { full_name: fullName, company_name: companyName, phone }
    }
  });
  if (error) return { ok: false, message: supabaseError(error, 'Registration failed.') };
  if (!data.session) {
    return {
      ok: true,
      mode: 'supabase',
      message: 'Account created. Check your email to confirm your account before signing in.'
    };
  }
  return {
    ok: true,
    mode: 'supabase',
    message: 'Account created successfully.'
  };
}

export async function requestPasswordReset({ email }) {
  if (!isSupabaseConfigured()) {
    return { ok: false, message: 'Supabase is not configured for this deployment.' };
  }
  const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email, {
    redirectTo: siteUrl('pages/reset-password.html')
  });
  if (error) return { ok: false, message: supabaseError(error, 'Could not send reset email.') };
  return {
    ok: true,
    mode: 'supabase',
    message: 'If an account exists for that email, a password reset link has been sent.'
  };
}

export async function confirmPasswordReset(password) {
  if (!isSupabaseConfigured()) {
    return { ok: false, message: 'Supabase is not configured for this deployment.' };
  }
  const { error } = await getSupabaseClient().auth.updateUser({ password });
  if (error) return { ok: false, message: supabaseError(error, 'Could not update password.') };
  return {
    ok: true,
    mode: 'supabase',
    message: 'Password updated successfully.'
  };
}