import { listProjects } from './project-service.js';
import { listInvoices, computeInvoiceFinancials } from './invoice-service.js';
import { listExpenses, computeExpenseFinancials } from './expense-service.js';
import { listPayments, summarizeCashFlow } from './payment-service.js';
import {
  calculateNetProfit,
  calculateMarginPercent,
  calculateTotalProjectValue,
  calculateEstimatedProfit,
  calculateRealizedGrossProfit,
  calculateCostVariance
} from '../utils/calculations.js';

function matchesPeriod(dateStr, period) {
  if (!period) return true;
  return String(dateStr || '').startsWith(period);
}

export function buildAccountingReport({ companyId = '', period = '' } = {}) {
  const invoices = listInvoices({ companyId }).filter(
    (inv) => inv.status !== 'Cancelled' && matchesPeriod(inv.issueDate, period)
  );
  const expenses = listExpenses({ companyId }).filter((exp) => matchesPeriod(exp.expenseDate, period));
  const payments = listPayments({ companyId }).filter((p) => matchesPeriod(p.date, period));
  const projects = listProjects({ companyId, includeArchived: true });

  // Preliminary VAT Summary (review before FTA / EmaraTax filing)
  let outputVat = 0;
  let taxableSales = 0;
  invoices.forEach((inv) => {
    const fin = computeInvoiceFinancials(inv);
    taxableSales += fin.taxableAmount;
    outputVat += fin.vatAmount;
  });

  let inputVatRecorded = 0;
  let inputVatForReview = 0;
  let inputVatExcluded = 0;
  expenses.forEach((exp) => {
    const vat = Number(exp.vatAmount || 0);
    inputVatRecorded += vat;
    if (exp.vatReviewStatus === 'Non-recoverable / Excluded') {
      inputVatExcluded += vat;
    } else {
      inputVatForReview += vat;
    }
  });

  const preliminaryNetVat = outputVat - inputVatForReview;

  // Profit & Loss (preliminary demonstration accrual)
  const revenue = invoices.reduce((sum, inv) => sum + computeInvoiceFinancials(inv).taxableAmount, 0);
  const directCosts = expenses.reduce((sum, exp) => sum + Number(exp.amountBeforeVat || 0), 0);
  const netProfit = calculateNetProfit(revenue, directCosts);
  const netMargin = calculateMarginPercent(netProfit, revenue);

  // Cash Flow (strictly separate from profit)
  const cashFlow = summarizeCashFlow(payments);

  // AR / AP Aging
  const today = new Date();
  const agingRows = [];
  invoices.forEach((inv) => {
    const fin = computeInvoiceFinancials(inv);
    if (fin.outstandingBalance <= 0.01) return;
    const due = inv.dueDate ? new Date(`${inv.dueDate}T00:00:00`) : today;
    const daysOverdue = Math.max(0, Math.floor((today - due) / (1000 * 60 * 60 * 24)));
    const bucket =
      daysOverdue === 0 ? 'Current' : daysOverdue <= 30 ? '1-30d' : daysOverdue <= 60 ? '31-60d' : '60d+';
    agingRows.push({
      side: 'AR (Receivable)',
      ref: inv.number,
      dueDate: inv.dueDate || '—',
      bucket,
      amount: fin.outstandingBalance
    });
  });

  expenses.forEach((exp) => {
    const fin = computeExpenseFinancials(exp);
    if (fin.balanceDue <= 0.01) return;
    const due = exp.dueDate ? new Date(`${exp.dueDate}T00:00:00`) : today;
    const daysOverdue = Math.max(0, Math.floor((today - due) / (1000 * 60 * 60 * 24)));
    const bucket =
      daysOverdue === 0 ? 'Current' : daysOverdue <= 30 ? '1-30d' : daysOverdue <= 60 ? '31-60d' : '60d+';
    agingRows.push({
      side: 'AP (Payable)',
      ref: `${exp.id} — ${exp.supplier}`,
      dueDate: exp.dueDate || '—',
      bucket,
      amount: fin.balanceDue
    });
  });

  // Project Profitability
  const projectRows = projects.map((p) => {
    const totalValue = calculateTotalProjectValue(p.contractValue, p.approvedVariations);
    const estProfit = calculateEstimatedProfit(totalValue, p.estimatedCost);
    const realizedGrossProfit = calculateRealizedGrossProfit(p.recognizedRevenue, p.actualDirectCost);
    const costVariance = calculateCostVariance(p.actualDirectCost, p.estimatedCost);
    return {
      code: p.code,
      name: p.name,
      status: p.status,
      totalValue,
      estProfit,
      recognizedRevenue: p.recognizedRevenue,
      realizedGrossProfit,
      costVariance
    };
  });

  return {
    vat: {
      taxableSales,
      outputVat,
      inputVatRecorded,
      inputVatForReview,
      inputVatExcluded,
      preliminaryNetVat
    },
    pnl: {
      revenue,
      directCosts,
      netProfit,
      netMargin
    },
    cashFlow,
    agingRows,
    projectRows
  };
}