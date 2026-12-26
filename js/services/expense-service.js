export const EXPENSE_CATEGORIES = [
  'Materials',
  'Labour',
  'Subcontractors',
  'Equipment',
  'Transportation',
  'Fuel',
  'Office rent',
  'Utilities',
  'Internet and telephone',
  'Software subscriptions',
  'Marketing',
  'Government fees',
  'Licence fees',
  'Professional fees',
  'Travel',
  'Miscellaneous'
];

/**
 * In-memory demonstration expense store.
 * Outgoing payments are tracked inside `payments[]` so expenses are never
 * double-counted in totals. Input VAT is NOT automatically assumed recoverable.
 */
const SEED_EXPENSES = [
  {
    id: 'EXP-881',
    companyId: 'cmp-1',
    projectId: 'PRJ-101',
    supplier: 'Gulf Joinery Works (Demo)',
    category: 'Subcontractors',
    description: 'Acoustic ceiling & wall joinery milestone',
    expenseDate: '2026-11-15',
    dueDate: '2026-12-15',
    amountBeforeVat: 120000,
    vatAmount: 6000,
    vatReviewStatus: 'Needs review',
    paymentMethod: 'Bank transfer',
    reference: 'PO-4401',
    receiptName: '',
    notes: 'Verify tax invoice before claiming input VAT.',
    payments: [
      { id: 'OUT-101', date: '2026-11-20', amount: 70000, method: 'Bank transfer', ref: 'TRF-901' }
    ]
  },
  {
    id: 'EXP-882',
    companyId: 'cmp-1',
    projectId: 'PRJ-103',
    supplier: 'Emirates Ready-Mix (Demo)',
    category: 'Materials',
    description: 'Concrete slab batch #4',
    expenseDate: '2026-10-28',
    dueDate: '2026-11-28',
    amountBeforeVat: 90000,
    vatAmount: 4500,
    vatReviewStatus: 'Non-recoverable / Excluded',
    paymentMethod: 'Cheque',
    reference: 'CHQ-771',
    receiptName: '',
    notes: 'Demonstration entry.',
    payments: [
      { id: 'OUT-102', date: '2026-11-05', amount: 94500, method: 'Cheque', ref: 'CHQ-771' }
    ]
  },
  {
    id: 'EXP-883',
    companyId: 'cmp-1',
    projectId: '',
    supplier: 'Sharjah Cloud & Tools (Demo)',
    category: 'Software subscriptions',
    description: 'Monthly workspace tooling',
    expenseDate: '2026-12-01',
    dueDate: '2026-12-31',
    amountBeforeVat: 2400,
    vatAmount: 120,
    vatReviewStatus: 'Needs review',
    paymentMethod: 'Card',
    reference: 'SUB-12',
    receiptName: '',
    notes: 'Company-level overhead.',
    payments: []
  }
];

let expensesState = structuredClone(SEED_EXPENSES);

export function computeExpenseFinancials(expense) {
  const beforeVat = Number.isFinite(Number(expense.amountBeforeVat)) ? Number(expense.amountBeforeVat) : 0;
  const vat = Number.isFinite(Number(expense.vatAmount)) ? Number(expense.vatAmount) : 0;
  const total = beforeVat + vat;
  const amountPaid = (expense.payments || []).reduce(
    (sum, p) => sum + (Number.isFinite(Number(p.amount)) ? Number(p.amount) : 0),
    0
  );
  const balanceDue = Math.max(0, total - amountPaid);

  let paymentStatus = 'Unpaid';
  if (balanceDue <= 0.01 && total > 0) paymentStatus = 'Paid';
  else if (amountPaid > 0) paymentStatus = 'Partially Paid';

  return { total, amountPaid, balanceDue, paymentStatus };
}

export function listExpenses({ companyId = '' } = {}) {
  return expensesState
    .filter((e) => !companyId || e.companyId === companyId)
    .map((e) => structuredClone(e));
}

export function getExpenseById(id) {
  const found = expensesState.find((e) => e.id === id);
  return found ? structuredClone(found) : null;
}

export function saveExpense(record) {
  const normalized = structuredClone({
    companyId: 'cmp-1',
    projectId: '',
    category: 'Miscellaneous',
    amountBeforeVat: 0,
    vatAmount: 0,
    vatReviewStatus: 'Needs review',
    paymentMethod: 'Bank transfer',
    payments: [],
    ...record
  });

  if (!normalized.id) {
    const seq = 884 + expensesState.length;
    normalized.id = `EXP-${seq}`;
    expensesState.push(normalized);
  } else {
    const idx = expensesState.findIndex((e) => e.id === normalized.id);
    if (idx >= 0) {
      normalized.payments = expensesState[idx].payments || normalized.payments;
      expensesState[idx] = normalized;
    } else {
      expensesState.push(normalized);
    }
  }
  return structuredClone(normalized);
}

export function recordExpensePayment(id, { amount, method = 'Bank transfer', ref = '', date = '' }) {
  const idx = expensesState.findIndex((e) => e.id === id);
  if (idx < 0) return { ok: false, error: 'Expense not found.' };

  const current = expensesState[idx];
  const fin = computeExpenseFinancials(current);
  const payAmt = Number(amount);

  if (!Number.isFinite(payAmt) || payAmt <= 0) {
    return { ok: false, error: 'Outgoing payment must be greater than zero.' };
  }
  if (payAmt > fin.balanceDue + 0.01) {
    return {
      ok: false,
      error: `Payment exceeds remaining balance (${fin.balanceDue.toFixed(2)} AED). Overpayment blocked.`
    };
  }

  const nextPayments = [
    ...(current.payments || []),
    {
      id: `OUT-${100 + (current.payments?.length || 0) + expensesState.length}`,
      date: date || new Date().toISOString().slice(0, 10),
      amount: payAmt,
      method,
      ref
    }
  ];
  expensesState[idx] = { ...current, payments: nextPayments };
  return { ok: true, expense: structuredClone(expensesState[idx]) };
}

export function summarizeExpenses(rows) {
  const byMonth = new Map();
  const byCategory = new Map();
  const byProject = new Map();

  let totalBeforeVat = 0;
  let totalVat = 0;
  let totalExpenses = 0;
  let totalPaid = 0;

  rows.forEach((exp) => {
    const fin = computeExpenseFinancials(exp);
    totalBeforeVat += Number(exp.amountBeforeVat || 0);
    totalVat += Number(exp.vatAmount || 0);
    totalExpenses += fin.total;
    totalPaid += fin.amountPaid;

    const monthKey = (exp.expenseDate || 'Unknown').slice(0, 7);
    byMonth.set(monthKey, (byMonth.get(monthKey) || 0) + fin.total);

    const catKey = exp.category || 'Miscellaneous';
    byCategory.set(catKey, (byCategory.get(catKey) || 0) + fin.total);

    const prjKey = exp.projectId || 'Company Overhead';
    byProject.set(prjKey, (byProject.get(prjKey) || 0) + fin.total);
  });

  return {
    totalBeforeVat,
    totalVat,
    totalExpenses,
    totalPaid,
    totalUnpaid: Math.max(0, totalExpenses - totalPaid),
    byMonth: [...byMonth.entries()],
    byCategory: [...byCategory.entries()],
    byProject: [...byProject.entries()]
  };
}