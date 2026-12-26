import { renderSidebar } from '../components/sidebar.js';
import { renderNavbar } from '../components/navbar.js';
import { createToastManager } from '../components/toast.js';
import { renderTable } from '../components/table.js';
import { listCompanies } from '../services/company-service.js';
import { listCustomers } from '../services/customer-service.js';
import { listProjects } from '../services/project-service.js';
import { listInvoices } from '../services/invoice-service.js';
import { listExpenses } from '../services/expense-service.js';
import {
  PAYMENT_METHODS,
  listPayments,
  getAllocationBalance,
  recordPayment,
  markPaymentReversalPrepared,
  summarizeCashFlow
} from '../services/payment-service.js';
import { formatCurrency } from '../utils/currency.js';

function initPaymentsModule() {
  const sidebarEl = document.getElementById('sidebar');
  const backdropEl = document.getElementById('sidebar-backdrop');
  renderSidebar(sidebarEl, { activeId: 'payments' });

  function toggleSidebar() {
    sidebarEl?.classList.toggle('is-open');
    backdropEl?.classList.toggle('is-open');
  }
  backdropEl?.addEventListener('click', toggleSidebar);

  renderNavbar(document.getElementById('navbar'), {
    title: 'Incoming & Outgoing Payments',
    breadcrumbs: ['Workspace', 'Payments'],
    onToggleSidebar: toggleSidebar
  });

  const toast = createToastManager(document.getElementById('toast-region'));

  const companies = listCompanies();
  const customers = listCustomers();
  const projects = listProjects();
  const invoices = listInvoices();
  const expenses = listExpenses();

  const companyFilter = document.getElementById('company-filter');
  const directionFilter = document.getElementById('direction-filter');
  const methodFilter = document.getElementById('method-filter');
  const searchInput = document.getElementById('payment-search');

  const formCard = document.getElementById('payment-form-card');
  const form = document.getElementById('payment-form');
  const openBtn = document.getElementById('add-payment-btn');
  const cancelBtn = document.getElementById('cancel-payment-btn');
  const balanceHint = document.getElementById('allocation-balance-hint');

  if (companyFilter) {
    companyFilter.innerHTML =
      '<option value="">All Companies (Demo)</option>' +
      companies.map((c) => `<option value="${c.id}">${c.legalName}</option>`).join('');
  }
  if (methodFilter) {
    methodFilter.innerHTML =
      '<option value="">All Methods</option>' +
      PAYMENT_METHODS.map((m) => `<option value="${m}">${m}</option>`).join('');
  }

  if (form?.elements.companyId) {
    form.elements.companyId.innerHTML = companies.map((c) => `<option value="${c.id}">${c.legalName}</option>`).join('');
  }
  if (form?.elements.projectId) {
    form.elements.projectId.innerHTML =
      '<option value="">— No project —</option>' +
      projects.map((p) => `<option value="${p.id}">${p.code} — ${p.name}</option>`).join('');
  }
  if (form?.elements.method) {
    form.elements.method.innerHTML = PAYMENT_METHODS.map((m) => `<option value="${m}">${m}</option>`).join('');
  }

  function populateTargetOptions() {
    if (!form) return;
    const dir = form.elements.direction.value;
    const type = form.elements.targetType.value;
    const sel = form.elements.targetId;
    if (!sel) return;

    if (dir === 'Incoming' && type === 'invoice') {
      sel.innerHTML = invoices.map((i) => `<option value="${i.id}">${i.number}</option>`).join('');
    } else if (dir === 'Outgoing' && type === 'expense') {
      sel.innerHTML = expenses.map((e) => `<option value="${e.id}">${e.id} — ${e.supplier}</option>`).join('');
    } else {
      sel.innerHTML = '<option value="">Project / General Allocation</option>';
    }
    updateBalanceHint();
  }

  function updateBalanceHint() {
    if (!form || !balanceHint) return;
    const info = getAllocationBalance(form.elements.targetType.value, form.elements.targetId.value);
    balanceHint.textContent = Number.isFinite(info.balance)
      ? `Remaining balance: ${formatCurrency(info.balance)} (overpayment blocked)`
      : 'Unallocated ledger entry';
  }

  form?.elements.direction?.addEventListener('change', populateTargetOptions);
  form?.elements.targetType?.addEventListener('change', populateTargetOptions);
  form?.elements.targetId?.addEventListener('change', updateBalanceHint);

  function render() {
    const companyId = companyFilter?.value || '';
    const direction = directionFilter?.value || '';
    const method = methodFilter?.value || '';
    const q = String(searchInput?.value || '').trim().toLowerCase();

    const filtered = listPayments({ companyId }).filter((p) => {
      if (direction && p.direction !== direction) return false;
      if (method && p.method !== method) return false;
      if (q) {
        const hay = `${p.id} ${p.partyLabel} ${p.targetId} ${p.reference} ${p.method}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const cf = summarizeCashFlow(filtered);
    const kpiEl = document.getElementById('cashflow-kpis');
    if (kpiEl) {
      kpiEl.innerHTML = [
        ['Incoming Cash (Cleared)', formatCurrency(cf.incoming)],
        ['Outgoing Cash (Cleared)', formatCurrency(cf.outgoing)],
        ['Net Cash Movement', formatCurrency(cf.netCashMovement)]
      ]
        .map(
          ([label, val]) =>
            `<div class="kpi-card"><span class="text-muted" style="font-size:0.8rem;">${label}</span><strong class="kpi-value">${val}</strong></div>`
        )
        .join('');
    }

    renderTable(document.getElementById('payments-table'), {
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'date', label: 'Date' },
        {
          key: 'direction',
          label: 'Direction',
          render: (d) => `<span class="badge ${d === 'Incoming' ? 'badge-success' : 'badge-warning'}">${d}</span>`
        },
        { key: 'partyLabel', label: 'Counterparty' },
        { key: 'targetId', label: 'Allocation', render: (id, row) => (id ? `${row.targetType}: ${id}` : 'General') },
        { key: 'method', label: 'Method' },
        { key: 'amount', label: 'Amount', render: (v) => formatCurrency(v) },
        { key: 'status', label: 'Status' },
        {
          key: 'actions',
          label: 'Actions',
          render: (rowVal, row) =>
            row.status === 'Reversal Prepared'
              ? '<span class="text-muted" style="font-size:0.8rem;">Prepared</span>'
              : `<button type="button" class="btn btn-outline btn-sm" data-reverse-id="${row.id}">Prepare Reversal</button>`
        }
      ],
      rows: filtered,
      emptyMessage: 'No payments match your filters'
    });
  }

  openBtn?.addEventListener('click', () => {
    if (!form || !formCard) return;
    form.reset();
    form.elements.companyId.value = companies[0]?.id || 'cmp-1';
    form.elements.date.value = new Date().toISOString().slice(0, 10);
    form.elements.partyLabel.value = customers[0]?.name || 'Demo Counterparty';
    formCard.hidden = false;
    populateTargetOptions();
  });

  cancelBtn?.addEventListener('click', () => {
    if (formCard) formCard.hidden = true;
  });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const fd = new FormData(form);
    const res = recordPayment({
      companyId: String(fd.get('companyId') || 'cmp-1'),
      direction: String(fd.get('direction') || 'Incoming'),
      partyLabel: String(fd.get('partyLabel') || '').trim() || 'Demo Counterparty',
      projectId: String(fd.get('projectId') || ''),
      targetType: String(fd.get('targetType') || 'invoice'),
      targetId: String(fd.get('targetId') || ''),
      date: String(fd.get('date') || ''),
      amount: Number(fd.get('amount') || 0),
      method: String(fd.get('method') || 'Bank transfer'),
      reference: String(fd.get('reference') || '').trim(),
      notes: String(fd.get('notes') || '').trim()
    });
    if (!res.ok) {
      toast.show(res.error);
      return;
    }
    formCard.hidden = true;
    render();
    toast.show(`Recorded ${res.payment.direction.toLowerCase()} payment ${res.payment.id}.`);
  });

  document.getElementById('payments-table')?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-reverse-id]');
    if (!btn) return;
    const updated = markPaymentReversalPrepared(btn.dataset.reverseId);
    if (updated) {
      render();
      toast.show(`Reversal prepared for ${updated.id} (excluded from cleared net cash movement).`);
    }
  });

  [companyFilter, directionFilter, methodFilter, searchInput].forEach((el) => {
    el?.addEventListener('input', render);
    el?.addEventListener('change', render);
  });

  render();
}

initPaymentsModule();