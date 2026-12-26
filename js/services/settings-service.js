/**
 * In-memory demonstration settings & subscription preview store.
 * No live billing gateway or card processing is connected.
 */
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

let settingsState = structuredClone(DEFAULT_SETTINGS);

export function getSettingsState() {
  return structuredClone(settingsState);
}

export function updateProfileSettings(profile) {
  settingsState.profile = { ...settingsState.profile, ...profile };
  return structuredClone(settingsState.profile);
}

export function updatePreferencesSettings(preferences) {
  settingsState.preferences = { ...settingsState.preferences, ...preferences };
  return structuredClone(settingsState.preferences);
}

export function selectSubscriptionPlanPreview(planId, billingCycle = '') {
  settingsState.subscription = {
    ...settingsState.subscription,
    planId,
    billingCycle: billingCycle || settingsState.subscription.billingCycle,
    status: 'Demonstration Preview (Not Billed)'
  };
  return structuredClone(settingsState.subscription);
}