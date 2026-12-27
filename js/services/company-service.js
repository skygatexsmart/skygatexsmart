import { DEMO_COMPANIES } from '../data/demo-data.js';

const COMPANY_STORAGE_KEY = 'skygatex_companies';

/**
 * In-memory demonstration company store.
 * Sensitive details (trade licence, TRN, contact records) are intentionally
 * NOT written to localStorage or sessionStorage.
 */
const INITIAL_COMPANIES = DEMO_COMPANIES.map((base, idx) => ({
  id: base.id,
  legalName: base.name,
  tradingName: idx === 0 ? 'Al Noor Projects (Demo)' : 'Gulf Pulse MEP (Demo)',
  category: idx === 0 ? 'Construction & Contracting' : 'Maintenance & Technical Services',
  legalStructure: 'LLC',
  tradeLicenceNumber: idx === 0 ? 'CN-DEMO-10482' : 'SHJ-DEMO-88310',
  licensingAuthority: idx === 0 ? 'Dubai Economy & Tourism (DED)' : 'Sharjah Economic Development (SEDD)',
  emirate: base.emirate,
  address: idx === 0 ? 'Business Bay, Dubai (Demo)' : 'Al Majaz, Sharjah (Demo)',
  telephone: idx === 0 ? '+971 4 000 0001' : '+971 6 000 0002',
  email: idx === 0 ? 'info@alnoor-demo.ae' : 'ops@gulfpulse-demo.ae',
  website: '',
  currency: 'AED',
  financialYear: 'Jan - Dec',
  vatRegistered: 'Yes',
  trn: '',
  invoicePrefix: idx === 0 ? 'INV-' : 'GP-INV-',
  quotationPrefix: idx === 0 ? 'QTN-' : 'GP-QTN-',
  logoPreviewUrl: '',
  logoFileName: ''
}));

function loadCompanies() {
  try {
    if (typeof window === 'undefined') return structuredClone(INITIAL_COMPANIES);
    const stored = window.localStorage.getItem(COMPANY_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {}
  return structuredClone(INITIAL_COMPANIES);
}

let companiesState = loadCompanies();

function persistCompanies() {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(COMPANY_STORAGE_KEY, JSON.stringify(companiesState));
  } catch {}
}

export function listCompanies() {
  return companiesState.map((c) => ({ ...c }));
}

export function getCompanyById(id) {
  const found = companiesState.find((c) => c.id === id) || companiesState[0];
  return found ? { ...found } : null;
}

export function upsertCompany(record) {
  const normalized = {
    currency: 'AED',
    financialYear: 'Jan - Dec',
    vatRegistered: 'No',
    invoicePrefix: 'INV-',
    quotationPrefix: 'QTN-',
    ...record
  };

  if (!normalized.id) {
    normalized.id = `cmp-${Date.now()}`;
    companiesState.push(normalized);
  } else {
    const idx = companiesState.findIndex((c) => c.id === normalized.id);
    if (idx >= 0) {
      companiesState[idx] = { ...companiesState[idx], ...normalized };
    } else {
      companiesState.push(normalized);
    }
  }
  persistCompanies();
  return { ...normalized };
}

export const REQUIRED_COMPLETION_FIELDS = [
  { key: 'legalName', label: 'Legal company name' },
  { key: 'tradingName', label: 'Trading name' },
  { key: 'category', label: 'Business category' },
  { key: 'legalStructure', label: 'Legal structure' },
  { key: 'tradeLicenceNumber', label: 'Trade licence number' },
  { key: 'licensingAuthority', label: 'Licensing authority' },
  { key: 'emirate', label: 'Emirate' },
  { key: 'address', label: 'Address' },
  { key: 'telephone', label: 'Telephone' },
  { key: 'email', label: 'Email' },
  { key: 'currency', label: 'Currency' },
  { key: 'financialYear', label: 'Financial year' },
  { key: 'trn', label: 'Tax registration number (TRN)' },
  { key: 'invoicePrefix', label: 'Invoice numbering prefix' },
  { key: 'quotationPrefix', label: 'Quotation numbering prefix' }
];

export function evaluateCompanyCompletion(company) {
  if (!company) {
    return { percent: 0, missing: REQUIRED_COMPLETION_FIELDS.map((f) => f.label) };
  }
  const missing = REQUIRED_COMPLETION_FIELDS
    .filter((f) => !String(company[f.key] || '').trim())
    .map((f) => f.label);
  const completedCount = REQUIRED_COMPLETION_FIELDS.length - missing.length;
  const percent = Math.round((completedCount / REQUIRED_COMPLETION_FIELDS.length) * 100);
  return { percent, missing };
}