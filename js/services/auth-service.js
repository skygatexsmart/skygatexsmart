const REMEMBERED_EMAIL_KEY = 'skygatex_demo_remembered_email';

/**
 * Supabase-ready authentication abstraction.
 * Stage 03 uses an explicit local demonstration mode and NEVER stores passwords
 * or issues real authentication tokens.
 */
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

function isSupabaseConfigured() {
  const env = import.meta.env || {};
  return Boolean(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY);
}

export async function demoLogin({ email, rememberEmail }) {
  setRememberedEmail(email, rememberEmail);
  await new Promise((resolve) => window.setTimeout(resolve, 350));
  return {
    ok: true,
    mode: isSupabaseConfigured() ? 'demo-override' : 'demo-only',
    message:
      'Demonstration UI only: no session or backend authentication was created. Wire Supabase Auth in a later stage.'
  };
}

export async function demoRegister({ fullName, companyName, email }) {
  await new Promise((resolve) => window.setTimeout(resolve, 400));
  return {
    ok: true,
    mode: 'demo-only',
    message: `Demonstration registration validated for ${fullName} (${companyName}, ${email}). No account was created.`
  };
}

export async function demoRequestPasswordReset({ email }) {
  await new Promise((resolve) => window.setTimeout(resolve, 300));
  return {
    ok: true,
    mode: 'demo-only',
    message: `Demonstration recovery notice for ${email}: no reset email was dispatched because backend auth is not connected.`
  };
}

export async function demoConfirmPasswordReset() {
  await new Promise((resolve) => window.setTimeout(resolve, 300));
  return {
    ok: true,
    mode: 'demo-only',
    message:
      'Demonstration reset validated locally. No password was changed on any server.'
  };
}