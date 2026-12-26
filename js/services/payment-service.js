import { getInvoiceById, computeInvoiceFinancials, recordInvoicePayment } from './invoice-service.js';
import { getExpenseById, computeExpenseFinancials, recordExpensePayment } from './expense-service.js';

export const PAYMENT_METHODS = ['Cash', 'Bank transfer', 'Cheque', 'Card', 'Other'];

const SEED_PAYMENTS = [
  {
    id: 'PAY-901',
    companyId: 'cmp-1',
    direction: 'Incoming',
    partyLabel: 'Al Noor Hospitality Group (Demo)',
    projectId: 'PRJ-101',
    targetType: 'invoice',
    targetId: 'INV-2041',
    date: '2026-12-05',
    amount: 120000,
    method: 'Bank transfer',
    reference: 'TRX-8821',
    status: 'Cleared',
    notes: 'Partial settlement on progress claim #1.'
  },
  {
    id: 'OUT-101',
    companyId: 'cmp-1',
    direction: 'Outgoing',
    partyLabel: 'Gulf Joinery Works (Demo)',
    projectId: 'PRJ-101',
    targetType: 'expense',
    targetId: 'EXP-881',
    date: '2026-11-20',
    amount: 70000,
    method: 'Bank transfer',
    reference: 'TRF-901',
    status: 'Cleared',
    notes: 'Milestone advance.'
  },
  {
    id: 'OUT-102',
    companyId: 'cmp-1',
    direction: 'Outgoing',
    partyLabel: 'Emirates Ready-Mix (Demo)',
    projectId: 'PRJ-103',
    targetType: 'expense',
    targetId: 'EXP-882',
    date: '2026-11-05',
    amount: 94500,
    method: 'Cheque',
    reference: 'CHQ-771',
    status: 'Cleared',
    notes: 'Full slab settlement.'
  }
];

let paymentsState = structuredClone(SEED_PAYMENTS);

export function listPayments({ companyId = '' } = {}) {
  return paymentsState
    .filter((p) => !companyId || p.companyId === companyId)
    .map((p) => ({ ...p }));
}

export function getAllocationBalance(targetType, targetId) {
  if (targetType === 'invoice' && targetId) {
    const inv = getInvoiceById(targetId);
    if (!inv) return { found: false, balance: 0, label: 'Invoice not found' };
    const fin = computeInvoiceFinancials(inv);
    return { found: true, balance: fin.outstandingBalance, label: `${inv.number} (Due: ${fin.outstandingBalance.toFixed(2)} AED)` };
  }
  if (targetType === 'expense' && targetId) {
    const exp = getExpenseById(targetId);
    if (!exp) return { found: false, balance: 0, label: 'Expense not found' };
    const fin = computeExpenseFinancials(exp);
    return { found: true, balance: fin.balanceDue, label: `${exp.id} (Due: ${fin.balanceDue.toFixed(2)} AED)` };
  }
  return { found: true, balance: Infinity, label: 'Unallocated / Project-level' };
}

export function recordPayment(entry) {
  const amount = Number(entry.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: 'Payment amount must be greater than zero.' };
  }

  if (entry.direction === 'Incoming' && entry.targetType === 'invoice' && entry.targetId) {
    const res = recordInvoicePayment(entry.targetId, {
      amount,
      method: entry.method,
      ref: entry.reference,
      date: entry.date
    });
    if (!res.ok) return res;
  } else if (entry.direction === 'Outgoing' && entry.targetType === 'expense' && entry.targetId) {
    const res = recordExpensePayment(entry.targetId, {
      amount,
      method: entry.method,
      ref: entry.reference,
      date: entry.date
    });
    if (!res.ok) return res;
  }

  const record = {
    id: `${entry.direction === 'Incoming' ? 'PAY' : 'OUT'}-${910 + paymentsState.length}`,
    companyId: entry.companyId || 'cmp-1',
    direction: entry.direction === 'Outgoing' ? 'Outgoing' : 'Incoming',
    partyLabel: entry.partyLabel || 'Demo Counterparty',
    projectId: entry.projectId || '',
    targetType: entry.targetType || 'project',
    targetId: entry.targetId || '',
    date: entry.date || new Date().toISOString().slice(0, 10),
    amount,
    method: entry.method || 'Bank transfer',
    reference: entry.reference || '',
    status: 'Cleared',
    notes: entry.notes || ''
  };
  paymentsState.push(record);
  return { ok: true, payment: { ...record } };
}

export function markPaymentReversalPrepared(id) {
  const idx = paymentsState.findIndex((p) => p.id === id);
  if (idx < 0) return null;
  paymentsState[idx] = {
    ...paymentsState[idx],
    status: 'Reversal Prepared'
  };
  return { ...paymentsState[idx] };
}

export function summarizeCashFlow(payments) {
  let incoming = 0;
  let outgoing = 0;

  payments.forEach((p) => {
    if (p.status === 'Reversal Prepared' || p.status === 'Voided') return;
    const amt = Number.isFinite(Number(p.amount)) ? Number(p.amount) : 0;
    if (p.direction === 'Incoming') incoming += amt;
    else outgoing += amt;
  });

  return {
    incoming,
    outgoing,
    netCashMovement: incoming - outgoing
  };
}