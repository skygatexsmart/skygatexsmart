import { renderSidebar } from '../components/sidebar.js';
import { renderNavbar } from '../components/navbar.js';
import { createToastManager } from '../components/toast.js';
import {
  listCompanies,
  getCompanyById,
  upsertCompany,
  evaluateCompanyCompletion,
  fetchSupabaseCompanies,
  saveSupabaseCompany
} from '../services/company-service.js';

const STEP_COUNT = 4;

function initCompanyModule() {
  const sidebarEl = document.getElementById('sidebar');
  const backdropEl = document.getElementById('sidebar-backdrop');
  renderSidebar(sidebarEl, { activeId: 'company' });

  function toggleSidebar() {
    sidebarEl?.classList.toggle('is-open');
    backdropEl?.classList.toggle('is-open');
  }
  backdropEl?.addEventListener('click', toggleSidebar);

  renderNavbar(document.getElementById('navbar'), {
    title: 'Company Profile & Onboarding',
    breadcrumbs: ['Workspace', 'Company'],
    onToggleSidebar: toggleSidebar
  });

  const toast = createToastManager(document.getElementById('toast-region'));

  const selectorEl = document.getElementById('company-selector');
  const newBtn = document.getElementById('new-company-btn');
  const form = document.getElementById('company-wizard-form');
  const statusEl = document.getElementById('wizard-status');
  const prevBtn = document.getElementById('step-prev-btn');
  const nextBtn = document.getElementById('step-next-btn');
  const saveBtn = document.getElementById('save-company-btn');
  const stepIndicator = document.getElementById('step-indicator');

  const logoInput = document.getElementById('logo-file');
  const logoPreview = document.getElementById('logo-preview');
  const logoEmpty = document.getElementById('logo-empty');
  const removeLogoBtn = document.getElementById('remove-logo-btn');

  const completionBar = document.getElementById('completion-bar');
  const completionText = document.getElementById('completion-text');
  const missingList = document.getElementById('missing-fields-list');
  const summaryCard = document.getElementById('company-summary-view');

  let activeStep = 1;
  let activeCompanyId = listCompanies()[0]?.id || '';
  let supabaseCompanies = [];
  let draftLogoUrl = '';
  let draftLogoName = '';

  function revokeDraftLogo() {
    if (draftLogoUrl && draftLogoUrl.startsWith('blob:')) {
      URL.revokeObjectURL(draftLogoUrl);
    }
    draftLogoUrl = '';
    draftLogoName = '';
  }

  function renderLogoPreview() {
    if (draftLogoUrl) {
      if (logoPreview) {
        logoPreview.src = draftLogoUrl;
        logoPreview.hidden = false;
      }
      if (logoEmpty) logoEmpty.hidden = true;
      if (removeLogoBtn) removeLogoBtn.disabled = false;
    } else {
      if (logoPreview) {
        logoPreview.removeAttribute('src');
        logoPreview.hidden = true;
      }
      if (logoEmpty) {
        logoEmpty.textContent = 'No logo selected (in-memory preview only).';
        logoEmpty.hidden = false;
      }
      if (removeLogoBtn) removeLogoBtn.disabled = true;
    }
  }

  function populateSelector(selectedId, companiesOverride) {
    if (!selectorEl) return;
    const companies = companiesOverride || listCompanies();
    selectorEl.innerHTML = companies
      .map((c) => `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>${c.legalName || c.name}</option>`)
      .join('');
  }

  function readFormValues() {
    const fd = new FormData(form);
    return {
      id: activeCompanyId,
      legalName: String(fd.get('legalName') || '').trim(),
      tradingName: String(fd.get('tradingName') || '').trim(),
      category: String(fd.get('category') || '').trim(),
      legalStructure: String(fd.get('legalStructure') || '').trim(),
      tradeLicenceNumber: String(fd.get('tradeLicenceNumber') || '').trim(),
      licensingAuthority: String(fd.get('licensingAuthority') || '').trim(),
      emirate: String(fd.get('emirate') || '').trim(),
      address: String(fd.get('address') || '').trim(),
      telephone: String(fd.get('telephone') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      website: String(fd.get('website') || '').trim(),
      currency: String(fd.get('currency') || 'AED').trim(),
      financialYear: String(fd.get('financialYear') || 'Jan - Dec').trim(),
      vatRegistered: String(fd.get('vatRegistered') || 'No').trim(),
      trn: String(fd.get('trn') || '').trim(),
      invoicePrefix: String(fd.get('invoicePrefix') || 'INV-').trim(),
      quotationPrefix: String(fd.get('quotationPrefix') || 'QTN-').trim(),
      logoPreviewUrl: draftLogoUrl,
      logoFileName: draftLogoName
    };
  }

  function fillForm(company) {
    activeCompanyId = company?.id || '';
    revokeDraftLogo();
    draftLogoUrl = company?.logoPreviewUrl || '';
    draftLogoName = company?.logoFileName || '';

    const fields = [
      'legalName', 'tradingName', 'category', 'legalStructure',
      'tradeLicenceNumber', 'licensingAuthority', 'emirate',
      'address', 'telephone', 'email', 'website',
      'currency', 'financialYear', 'vatRegistered', 'trn',
      'invoicePrefix', 'quotationPrefix'
    ];
    fields.forEach((name) => {
      const el = form?.elements[name];
      if (el) el.value = company?.[name] || (name === 'currency' ? 'AED' : '');
    });
    if (logoInput) logoInput.value = '';
    renderLogoPreview();
    renderCompletionAndSummary(readFormValues());
  }

  function renderCompletionAndSummary(company) {
    const { percent, missing } = evaluateCompanyCompletion(company);
    if (completionBar) completionBar.style.width = `${percent}%`;
    if (completionText) completionText.textContent = `Setup completion: ${percent}%`;

    if (missingList) {
      missingList.innerHTML = missing.length
        ? missing.map((m) => `<li>${m}</li>`).join('')
        : '<li>All tracked onboarding fields are populated (no external TRN/licence verification claimed).</li>';
    }

    if (summaryCard) {
      summaryCard.innerHTML = `
        <div class="dashboard-grid-2">
          <div>
            <strong>${company.legalName || 'Unnamed Company'}</strong>
            <div class="text-muted" style="font-size:0.875rem;">${company.tradingName || 'No trading name'} • ${company.emirate || 'No Emirate'}</div>
            <div class="text-muted" style="font-size:0.85rem;">Authority: ${company.licensingAuthority || '—'} | Licence: ${company.tradeLicenceNumber || '—'}</div>
          </div>
          <div style="font-size:0.875rem;">
            <div>Currency: <strong>${company.currency}</strong> | FY: <strong>${company.financialYear}</strong></div>
            <div>VAT Registered: <strong>${company.vatRegistered}</strong> | TRN: <strong>${company.trn || 'Pending'}</strong></div>
            <div>Prefixes: <strong>${company.quotationPrefix}</strong> / <strong>${company.invoicePrefix}</strong></div>
          </div>
        </div>
      `;
    }
  }

  function setStep(step) {
    activeStep = Math.min(Math.max(1, step), STEP_COUNT);
    form?.querySelectorAll('[data-step]').forEach((panel) => {
      const pStep = Number(panel.getAttribute('data-step'));
      panel.hidden = pStep !== activeStep;
    });
    if (stepIndicator) {
      stepIndicator.textContent = `Step ${activeStep} of ${STEP_COUNT}`;
    }
    if (prevBtn) prevBtn.disabled = activeStep === 1;
    if (nextBtn) nextBtn.hidden = activeStep === STEP_COUNT;
    if (saveBtn) saveBtn.hidden = activeStep !== STEP_COUNT;
    renderCompletionAndSummary(readFormValues());
  }

  logoInput?.addEventListener('change', () => {
    const file = logoInput.files?.[0];
    if (!file) return;
    revokeDraftLogo();
    draftLogoUrl = URL.createObjectURL(file);
    draftLogoName = file.name;
    renderLogoPreview();
    toast.show(`Logo preview loaded in memory: ${file.name}`);
  });

  removeLogoBtn?.addEventListener('click', () => {
    revokeDraftLogo();
    if (logoInput) logoInput.value = '';
    renderLogoPreview();
    toast.show('Logo preview removed.');
  });

  prevBtn?.addEventListener('click', () => setStep(activeStep - 1));
  nextBtn?.addEventListener('click', () => setStep(activeStep + 1));

  form?.addEventListener('input', () => {
    renderCompletionAndSummary(readFormValues());
  });

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const values = readFormValues();
    if (!values.legalName) {
      if (statusEl) statusEl.textContent = 'Legal company name is required before saving.';
      setStep(1);
      return;
    }
    const result = await saveSupabaseCompany(values);
    if (!result.ok) {
      if (statusEl) statusEl.textContent = result.error;
      toast.show(result.error);
      return;
    }
    const refreshed = await fetchSupabaseCompanies();
    const saved = refreshed.ok
      ? refreshed.companies.find((c) => c.id === (result.id || values.id)) || refreshed.companies[0]
      : null;
    if (saved) {
      activeCompanyId = saved.id;
      populateSelector(activeCompanyId, refreshed.companies);
      fillForm(saved);
      renderCompletionAndSummary(saved);
    }
    if (statusEl) {
      statusEl.textContent = `Saved "${saved?.legalName || values.legalName}" successfully in Supabase.`;
    }
    toast.show('Company profile saved to Supabase.');
  });

  selectorEl?.addEventListener('change', () => {
    const company = supabaseCompanies.find((item) => item.id === selectorEl.value) || getCompanyById(selectorEl.value);
    if (company) {
      fillForm(company);
      setStep(1);
    }
  });

  newBtn?.addEventListener('click', () => {
    activeCompanyId = '';
    fillForm({
      id: '',
      legalName: '',
      tradingName: '',
      category: 'Construction & Contracting',
      legalStructure: 'LLC',
      emirate: 'Dubai',
      currency: 'AED',
      financialYear: 'Jan - Dec',
      vatRegistered: 'Yes',
      invoicePrefix: 'INV-',
      quotationPrefix: 'QTN-'
    });
    setStep(1);
    toast.show('Started new company onboarding draft.');
  });

  (async () => {
    const result = await fetchSupabaseCompanies();
    if (result.ok) {
      supabaseCompanies = result.companies;
      const initial = result.companies[0];
      if (initial) {
        populateSelector(initial.id, result.companies);
        fillForm(initial);
      } else {
        activeCompanyId = '';
        populateSelector('');
        fillForm({
          id: '',
          legalName: '',
          currency: 'AED',
          financialYear: 'Jan - Dec',
          vatRegistered: 'No',
          invoicePrefix: 'INV-',
          quotationPrefix: 'QTN-'
        });
      }
    } else if (statusEl) {
      statusEl.textContent = result.error;
    }
    setStep(1);
  })();
}

initCompanyModule();