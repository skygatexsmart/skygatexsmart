/**
 * In-memory demonstration quotation store.
 * Quotations are strictly commercial proposals (NOT invoices) and are not
 * persisted to localStorage.
 */
const SEED_QUOTATIONS = [
  {
    id: 'QTN-301',
    number: 'QTN-2026-0301',
    companyId: 'cmp-1',
    customerId: 'CUS-001',
    projectId: 'PRJ-101',
    issueDate: '2026-11-20',
    expiryDate: '2027-01-05',
    currency: 'AED',
    subject: 'Marina Retail Fit-Out — Joinery & MEP Scope',
    introduction: 'Thank you for inviting Sky GateX demo partner to quote on this commercial fit-out package.',
    discount: 0,
    standardVatRate: 5,
    status: 'Accepted',
    notes: 'Prices exclude municipality permit fees unless specified.',
    terms: 'Validity: 30 days. Payment: 40% advance, 40% progress, 20% handover.',
    items: [
      {
        description: 'Custom Joinery & Acoustic Wall Panels',
        quantity: 1,
        unit: 'Lot',
        unitPrice: 280000,
        discount: 0,
        taxCategory: 'standard'
      },
      {
        description: 'MEP First Fix & Testing',
        quantity: 1,
        unit: 'Lot',
        unitPrice: 200000,
        discount: 0,
        taxCategory: 'standard'
      }
    ]
  },
  {
    id: 'QTN-304',
    number: 'QTN-2026-0304',
    companyId: 'cmp-1',
    customerId: 'CUS-002',
    projectId: 'PRJ-103',
    issueDate: '2026-12-01',
    expiryDate: '2026-12-24',
    currency: 'AED',
    subject: 'Additional Perimeter Drainage Works',
    introduction: 'Commercial quotation for optional drainage channel extension.',
    discount: 1000,
    standardVatRate: 5,
    status: 'Sent',
    notes: 'Subject to site access confirmation.',
    terms: 'Validity: 21 days.',
    items: [
      {
        description: 'Excavation & Channel Installation',
        quantity: 25,
        unit: 'lm',
        unitPrice: 680,
        discount: 0,
        taxCategory: 'standard'
      }
    ]
  }
];

let quotationsState = structuredClone(SEED_QUOTATIONS);

export function listQuotations({ companyId = '' } = {}) {
  return quotationsState
    .filter((q) => !companyId || q.companyId === companyId)
    .map((q) => structuredClone(q));
}

export function getQuotationById(id) {
  const found = quotationsState.find((q) => q.id === id);
  return found ? structuredClone(found) : null;
}

export function saveQuotation(record) {
  const normalized = structuredClone({
    companyId: 'cmp-1',
    customerId: 'CUS-001',
    projectId: '',
    currency: 'AED',
    discount: 0,
    standardVatRate: 5,
    status: 'Draft',
    items: [],
    ...record
  });

  if (!normalized.id) {
    const seq = 305 + quotationsState.length;
    normalized.id = `QTN-${seq}`;
    normalized.number = normalized.number || `QTN-2026-0${seq}`;
    quotationsState.push(normalized);
  } else {
    const idx = quotationsState.findIndex((q) => q.id === normalized.id);
    if (idx >= 0) quotationsState[idx] = normalized;
    else quotationsState.push(normalized);
  }
  return structuredClone(normalized);
}

export function duplicateQuotation(id) {
  const source = getQuotationById(id);
  if (!source) return null;
  const seq = 305 + quotationsState.length;
  const copy = {
    ...source,
    id: `QTN-${seq}`,
    number: `QTN-2026-0${seq}`,
    status: 'Draft',
    issueDate: new Date().toISOString().slice(0, 10)
  };
  quotationsState.push(copy);
  return structuredClone(copy);
}