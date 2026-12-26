import { calculateDocumentTotals, calculateOutstandingReceivables } from '../utils/calculations.js';

/**
 * In-memory demonstration invoice store.
 * Ordinary printable invoice records only — does NOT claim UAE e-invoicing compliance.
 */
const SEED_INVOICES = [
  {
    id: 'INV-2041',
    number: 'INV-2026-2041',
    companyId: 'cmp-1',
    customerId: 'CUS-001',
    projectId: 'PRJ-101',
    quotationId: 'QTN-301',
    type: 'Progress',
    issueDate: '2026-11-25',
    dueDate: '2026-12-25',
    currency: 'AED',
    discount: 0,
    standardVatRate: 5,
    status: 'Partially Paid',
    notes: 'Progress claim #1 for joinery & MEP installation.',
    terms: 'Net 30 from issue date.',
    internalRef: 'REF-DXB-01',
    items: [
      {
        description: 'Progress Claim #1 — Joinery & MEP',
        quantity: 1,
        unit: 'Milestone',
        unitPrice: 200000,
        discount: 0,
        taxCategory: 'standard'
      }
    ],
    payments: [
      { id: 'PAY-901', date: '2026-12-05', amount: 120000, method: 'Bank transfer', ref: 'TRX-8821' }
    ]
  },
  {
    id: 'INV-2040',
    number: 'INV-2026-2040',
    companyId: 'cmp-1',
    customerId: 'CUS-002',
    projectId: 'PRJ-103',
    quotationId: '',
    type: 'Standard',
    issueDate: '2026-11-01',
    dueDate: '2026-12-01',
    currency: 'AED',
    discount: 0,
    standardVatRate: 5,
    status: 'Overdue',
    notes: 'Site drainage materials billing.',
    terms: 'Net 30.',
    internalRef: 'REF-JAF-09',
    items: [
      {
        description: 'Drainage Piping Supply',
        quantity: 1,
        unit: 'Lot',
        unitPrice: 44761.9,
        discount: 0,
        taxCategory: 'standard'
      }
    ],
    payments: []
  }
];

let invoicesState = structuredClone(SEED_INVOICES);

export function computeInvoiceFinancials(invoice) {
  const totals = calculateDocumentTotals(
    invoice.items,
    invoice.discount,
    invoice.standardVatRate
  );
  const amountPaid = (invoice.payments || []).reduce(
    (sum, p) => sum + (Number.isFinite(Number(p.amount)) ? Number(p.amount) : 0),
    0
  );
  const outstandingBalance = calculateOutstandingReceivables(totals.grandTotal, amountPaid);
  return { ...totals, amountPaid, outstandingBalance };
}

export function listInvoices({ companyId = '' } = {}) {
  return invoicesState
    .filter((inv) => !companyId || inv.companyId === companyId)
    .map((inv) => structuredClone(inv));
}

export function getInvoiceById(id) {
  const found = invoicesState.find((inv) => inv.id === id);
  return found ? structuredClone(found) : null;
}

export function saveInvoice(record) {
  const normalized = structuredClone({
    companyId: 'cmp-1',
    customerId: 'CUS-001',
    projectId: '',
    quotationId: '',
    type: 'Standard',
    currency: 'AED',
    discount: 0,
    standardVatRate: 5,
    status: 'Draft',
    items: [],
    payments: [],
    ...record
  });

  if (!normalized.id) {
    const seq = 2042 + invoicesState.length;
    normalized.id = `INV-${seq}`;
    normalized.number = normalized.number || `INV-2026-${seq}`;
    invoicesState.push(normalized);
  } else {
    const idx = invoicesState.findIndex((inv) => inv.id === normalized.id);
    if (idx >= 0) {
      normalized.payments = invoicesState[idx].payments || normalized.payments;
      invoicesState[idx] = normalized;
    } else {
      invoicesState.push(normalized);
    }
  }
  return structuredClone(normalized);
}

export function duplicateInvoice(id) {
  const source = getInvoiceById(id);
  if (!source) return null;
  const seq = 2042 + invoicesState.length;
  const copy = {
    ...source,
    id: `INV-${seq}`,
    number: `INV-2026-${seq}`,
    status: 'Draft',
    payments: [],
    issueDate: new Date().toISOString().slice(0, 10)
  };
  invoicesState.push(copy);
  return structuredClone(copy);
}

export function createInvoiceFromQuotation(quotation) {
  const seq = 2042 + invoicesState.length;
  const inv = {
    id: `INV-${seq}`,
    number: `INV-2026-${seq}`,
    companyId: quotation.companyId,
    customerId: quotation.customerId,
    projectId: quotation.projectId || '',
    quotationId: quotation.id,
    type: 'Standard',
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: quotation.expiryDate || '',
    currency: quotation.currency || 'AED',
    discount: quotation.discount || 0,
    standardVatRate: quotation.standardVatRate ?? 5,
    status: 'Draft',
    notes: `Created from quotation ${quotation.number}. ${quotation.notes || ''}`.trim(),
    terms: quotation.terms || 'Net 30.',
    internalRef: `FROM-${quotation.id}`,
    items: structuredClone(quotation.items || []),
    payments: []
  };
  invoicesState.push(inv);
  return structuredClone(inv);
}

export function recordInvoicePayment(id, { amount, method = 'Bank transfer', ref = '', date = '' }) {
  const idx = invoicesState.findIndex((inv) => inv.id === id);
  if (idx < 0) return { ok: false, error: 'Invoice not found.' };

  const current = invoicesState[idx];
  if (current.status === 'Cancelled') {
    return { ok: false, error: 'Cannot record payment against a cancelled invoice.' };
  }

  const paymentAmount = Number(amount);
  if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
    return { ok: false, error: 'Payment amount must be greater than zero.' };
  }

  const fin = computeInvoiceFinancials(current);
  // Prevent silent overpayment beyond outstanding balance (allow 0.01 rounding tolerance)
  if (paymentAmount > fin.outstandingBalance + 0.01) {
    return {
      ok: false,
      error: `Payment exceeds remaining balance (${fin.outstandingBalance.toFixed(2)} AED). Overpayment blocked.`
    };
  }

  const paymentEntry = {
    id: `PAY-${900 + (current.payments?.length || 0) + invoicesState.length}`,
    date: date || new Date().toISOString().slice(0, 10),
    amount: paymentAmount,
    method,
    ref
  };

  const nextPayments = [...(current.payments || []), paymentEntry];
  const nextFin = computeInvoiceFinancials({ ...current, payments: nextPayments });
  const nextStatus =
    nextFin.outstandingBalance <= 0.01
      ? 'Paid'
      : nextFin.amountPaid > 0
        ? 'Partially Paid'
        : current.status;

  invoicesState[idx] = { ...current, payments: nextPayments, status: nextStatus };
  return { ok: true, invoice: structuredClone(invoicesState[idx]) };
}