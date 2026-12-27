import { renderSidebar } from '../components/sidebar.js';
import { renderNavbar } from '../components/navbar.js';
import { applyWorkspaceTheme } from '../components/navbar.js';
import { createToastManager } from '../components/toast.js';
import { PLANS } from '../config/plans-config.js';
import {
  getSettingsState,
  updateProfileSettings,
  updatePreferencesSettings,
  selectSubscriptionPlanPreview,
  fetchSupabasePreferences,
  saveSupabasePreferences
} from '../services/settings-service.js';

function initSettingsModule() {
  const sidebarEl = document.getElementById('sidebar');
  const backdropEl = document.getElementById('sidebar-backdrop');
  renderSidebar(sidebarEl, { activeId: 'settings' });

  function toggleSidebar() {
    sidebarEl?.classList.toggle('is-open');
    backdropEl?.classList.toggle('is-open');
  }
  backdropEl?.addEventListener('click', toggleSidebar);

  renderNavbar(document.getElementById('navbar'), {
    title: 'Settings & Subscription',
    breadcrumbs: ['Workspace', 'Settings'],
    onToggleSidebar: toggleSidebar
  });

  const toast = createToastManager(document.getElementById('toast-region'));

  const profileForm = document.getElementById('profile-form');
  const prefsForm = document.getElementById('preferences-form');
  const plansGrid = document.getElementById('plans-grid');
  const currentPlanBadge = document.getElementById('current-plan-badge');

  function applyTheme(theme) {
    applyWorkspaceTheme(theme);
  }

  function hydrateForms() {
    const state = getSettingsState();
    if (profileForm) {
      profileForm.elements.fullName.value = state.profile.fullName;
      profileForm.elements.email.value = state.profile.email;
      profileForm.elements.role.value = state.profile.role;
      profileForm.elements.phone.value = state.profile.phone;
    }
    if (prefsForm) {
      prefsForm.elements.theme.value = state.preferences.theme;
      prefsForm.elements.defaultCurrency.value = state.preferences.defaultCurrency;
      prefsForm.elements.fiscalYearStart.value = state.preferences.fiscalYearStart;
      prefsForm.elements.vatFilingFrequency.value = state.preferences.vatFilingFrequency;
    }
    applyTheme(state.preferences.theme);
    renderPlans(state.subscription);
  }

  function renderPlans(subscription) {
    const planList = Array.isArray(PLANS) ? PLANS : Object.values(PLANS || {});
    const activeId = subscription.planId;

    if (currentPlanBadge) {
      currentPlanBadge.textContent = `Active Preview: ${String(activeId).toUpperCase()} (${subscription.billingCycle}) — ${subscription.status}`;
    }

    if (!plansGrid) return;
    plansGrid.innerHTML = planList
      .map((plan) => {
        const id = plan.id || plan.key;
        const isCurrent = id === activeId;
        const features = Array.isArray(plan.features) ? plan.features : [];
        return `
          <article class="card stack-sm" style="border-color:${isCurrent ? 'var(--color-gold)' : 'var(--color-border)'};">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <h3 style="margin:0;font-size:1.05rem;">${plan.name || id}</h3>
              <span class="badge ${isCurrent ? 'badge-warning' : 'badge-info'}">${isCurrent ? 'Selected Preview' : 'Tier'}</span>
            </div>
            <div style="font-size:1.25rem;font-weight:700;">${plan.priceLabel || 'Demo Pricing'}</div>
            <p class="text-muted" style="margin:0;font-size:0.85rem;">${plan.description || ''}</p>
            ${
              features.length
                ? `<ul style="margin:0;padding-inline-start:1.1rem;font-size:0.84rem;">${features.map((f) => `<li>${f}</li>`).join('')}</ul>`
                : ''
            }
            <button type="button" class="btn ${isCurrent ? 'btn-outline' : 'btn-gold'} btn-sm" data-select-plan="${id}">
              ${isCurrent ? 'Current Preview Plan' : 'Preview Plan Switch'}
            </button>
          </article>
        `;
      })
      .join('');
  }

  profileForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const fd = new FormData(profileForm);
    updateProfileSettings({
      fullName: String(fd.get('fullName') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      phone: String(fd.get('phone') || '').trim()
    });
    toast.show('Profile details updated in session memory.');
  });

  prefsForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fd = new FormData(prefsForm);
    const theme = String(fd.get('theme') || 'light');
    const preferences = {
      theme,
      defaultCurrency: String(fd.get('defaultCurrency') || 'AED'),
      fiscalYearStart: String(fd.get('fiscalYearStart') || 'January'),
      vatFilingFrequency: String(fd.get('vatFilingFrequency') || 'Quarterly (Demo)')
    };
    updatePreferencesSettings(preferences);
    applyTheme(theme);
    const result = await saveSupabasePreferences({ ...getSettingsState(), preferences });
    toast.show(result.ok ? 'Workspace preferences saved to Supabase.' : result.error);
  });

  plansGrid?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-select-plan]');
    if (!btn) return;
    const planId = btn.dataset.selectPlan;
    const updated = selectSubscriptionPlanPreview(planId);
    renderPlans(updated);
    toast.show(`Switched subscription preview to ${planId.toUpperCase()} (no charge processed).`);
  });

  (async () => {
    const result = await fetchSupabasePreferences();
    if (result.ok && result.preferences) {
      if (result.preferences.preferences) {
        updatePreferencesSettings(result.preferences.preferences);
        applyTheme(result.preferences.preferences.theme || 'light');
      }
      if (result.preferences.profile) updateProfileSettings(result.preferences.profile);
    }
    hydrateForms();
  })();
}

initSettingsModule();