/**
 * In-memory demonstration settings & subscription preview store.
 * No live billing gateway or card processing is connected.
 */
import { getSupabaseClient, isSupabaseConfigured } from './supabase-client.js';

const DEFAULT_SETTINGS = {
  profile: {
    fullName: 'Demo Workspace Owner',
    email: 'owner@skygatex-demo.ae',
    role: 'Admin (Demo)',
    phone: '+971 50 000 0000'
  },
  preferences: {
    theme: 'light',
    defaultCurrency: 'AED',
    fiscalYearStart: 'January',
    vatFilingFrequency: 'Quarterly (Demo)'
  },
  subscription: {
    planId: 'growth',
    billingCycle: 'Monthly',
    status: 'Demonstration Preview'
  }
};

const SETTINGS_STORAGE_KEY = 'skygatex_settings';

function loadSettings() {
  try {
    if (typeof window === 'undefined') return structuredClone(DEFAULT_SETTINGS);
    const stored = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (stored) {
      return { ...structuredClone(DEFAULT_SETTINGS), ...JSON.parse(stored) };
    }
  } catch {}
  return structuredClone(DEFAULT_SETTINGS);
}

let settingsState = loadSettings();

function persistSettings() {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settingsState));
  } catch {}
}

export function getSettingsState() {
  return structuredClone(settingsState);
}

export function updateProfileSettings(profile) {
  settingsState.profile = { ...settingsState.profile, ...profile };
  persistSettings();
  return structuredClone(settingsState.profile);
}

export function updatePreferencesSettings(preferences) {
  settingsState.preferences = { ...settingsState.preferences, ...preferences };
  persistSettings();
  return structuredClone(settingsState.preferences);
}

export function selectSubscriptionPlanPreview(planId, billingCycle = '') {
  settingsState.subscription = {
    ...settingsState.subscription,
    planId,
    billingCycle: billingCycle || settingsState.subscription.billingCycle,
    status: 'Demonstration Preview (Not Billed)'
  };
  persistSettings();
  return structuredClone(settingsState.subscription);
}

export async function fetchSupabasePreferences() {
  if (!isSupabaseConfigured()) return { ok: false, error: 'Supabase is not configured.' };
  const supabase = getSupabaseClient();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return { ok: false, error: 'Please sign in to load settings.' };
  const { data, error } = await supabase
    .from('user_preferences')
    .select('preferences')
    .eq('user_id', sessionData.session.user.id)
    .maybeSingle();
  if (error) return { ok: false, error: error.message };
  return { ok: true, preferences: data?.preferences || null };
}

export async function saveSupabasePreferences(preferences) {
  if (!isSupabaseConfigured()) return { ok: false, error: 'Supabase is not configured.' };
  const supabase = getSupabaseClient();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return { ok: false, error: 'Please sign in to save settings.' };
  const payload = {
    user_id: sessionData.session.user.id,
    preferences,
    updated_at: new Date().toISOString()
  };
  const { error } = await supabase.from('user_preferences').upsert(payload).select();
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}