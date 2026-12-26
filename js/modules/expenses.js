import { renderSidebar } from '../components/sidebar.js';
import { renderNavbar } from '../components/navbar.js';
import { createToastManager } from '../components/toast.js';
import { renderTable } from '../components/table.js';
import { openPaymentModal } from '../components/payment-modal.js';
import { listCompanies } from '../services/company-service.js';
import { listProjects } from '../services/project-service.js';
import {
  EXPENSE_CATEGORIES,
  listExpenses,
  getExpenseById,
  saveExpense,
  recordExpensePayment,
  computeExpenseFinancials,
  summarizeExpenses
} from '../services/expense-service.js';
import { postPaymentAtomicRpc } from '../services/supabase-repository.js';
import { recordTelemetryEvent } from '../services/telemetry-service.js';
import { formatCurrency } from '../utils/currency.js';
import { escapeHtml } from '../utils/sanitize.js';

function getOverdueBadge(exp) {
  const fin = computeExpenseFinancials(exp);
  if (fin.balanceDue <= 0.01 || !exp.dueDate) return { text: '—', cls: 'badge-info' };
  const today = new Date();
  const due = new Date(`${exp.dueDate}T00:00:00`);
  const days = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
  if (days < 0) return { text: `Overdue (${Math.abs(days)}d)`, cls: 'badge-danger' };
  if (days <= 7) return { text: `Due in ${days}d`, cls: 'badge-warning' };
  return { text: 'Upcoming', cls: 'badge-success' };
}

function initExpensesModule() {
  const sidebarEl = document.getElementById('sidebar');
  const backdropEl = document.getElementById('sidebar-backdrop');
  renderSidebar(sidebarEl, { activeId: 'expenses' });

  function toggleSidebar() {
    sidebarEl?.classList.toggle('is-open');
    backdropEl?.classList.toggle('is-open');
  }
  backdropEl?.addEventListener('click', toggleSidebar);

  renderNavbar(document.getElementById('navbar'), {
    title: 'Expense Management',
    breadcrumbs: ['Workspace', 'Expenses'],
    onToggleSidebar: toggleSidebar
  });

  const toast = createToastManager(document.getElementById('toast-region'));
  const modalHost = document.getElementById('payment-modal-host');

  const companies = listCompanies();
  const projects = listProjects();
  const projectMap = new Map(projects.map((p) => [p.id, `${p.code} — ${p.name}`]));

  const companyFilter = document.getElementById('company-filter');
  const categoryFilter = document.getElementById('category-filter');
  const projectFilter = document.getElementById('project-filter');
  const searchInput = document.getElementById('expense-search');
  const addBtn = document.getElementById('add-expense-btn');
  const formCard = document.getElementById('expense-form-card');
  const form = document.getElementById('expense-form');
  const cancelBtn = document.getElementById('cancel-expense-btn');
  const detailCard = document.getElementById('expense-detail-card');

  const receiptInput = document.getElementById('exp-receipt');
  const receiptPreview = document.getElementById('exp-receipt-preview');
  const receiptNameLabel = document.getElementById('exp-receipt-name');
  let receiptUrl = '';
  let receiptName = '';

  if (companyFilter) {
    companyFilter.innerHTML =
      '<option value="">All Companies (Demo)</option>' +
      companies.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.legalName)}</option>`).join('');
  }
  if (categoryFilter) {
    categoryFilter.innerHTML =
      '<option value="">All Categories</option>' +
      EXPENSE_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  }
  if (projectFilter) {
    projectFilter.innerHTML =
      '<option value="">All Projects &amp; Overhead</option>' +
      projects.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.code)} — ${escapeHtml(p.name)}</option>`).join('');
  }
  if (form?.elements.companyId) {
    form.elements.companyId.innerHTML = companies.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.legalName)}</option>`).join('');
  }
  if (form?.elements.projectId) {
    form.elements.projectId.innerHTML =
      '<option value="">Company Overhead (No Project)</option>' +
      projects.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.code)} — ${escapeHtml(p.name)}</option>`).join('');
  }
  if (form?.elements.category) {
    form.elements.category.innerHTML = EXPENSE_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  }

  function revokeReceipt() {
    if (receiptUrl && receiptUrl.startsWith('blob:')) {
      URL.revokeObjectURL(receiptUrl);
    }
    receiptUrl = '';
    receiptName = '';
  }

  window.addEventListener('pagehide', revokeReceipt);

  receiptInput?.addEventListener('change', () => {
    const file = receiptInput.files?.[0];
    if (!file) return;
    revokeReceipt();
    receiptName = file.name;
    if (receiptNameLabel) receiptNameLabel.textContent = `Selected (local preview only): ${file.name}`;
    if (file.type.startsWith('image/') && receiptPreview) {
      receiptUrl = URL.createObjectURL(file);
      receiptPreview.src = receiptUrl;
      receiptPreview.hidden = false;
    } else if (receiptPreview) {
      receiptPreview.hidden = true;
    }
  });

  function getFiltered() {
    const companyId = companyFilter?.value || '';
    const category = categoryFilter?.value || '';
    const projectId = projectFilter?.value || '';
    const q = String(searchInput?.value || '').trim().toLowerCase();

    return listExpenses({ companyId }).filter((e) => {
      if (category && e.category !== category) return false;
      if (projectId && e.projectId !== projectId) return false;
      if (q) {
        const hay = `${e.id} ${e.supplier} ${e.category} ${e.description} ${e.reference}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderSummaries(rows) {
    const s = summarizeExpenses(rows);
    const kpiEl = document.getElementById('expense-kpis');
    if (kpiEl) {
      kpiEl.innerHTML = [
        ['Total Expenses (incl. VAT)', formatCurrency(s.totalExpenses)],
        ['Outgoing Paid', formatCurrency(s.totalPaid)],
        ['Unpaid Payables', formatCurrency(s.totalUnpaid)],
        ['VAT Recorded (Review Only)', formatCurrency(s.totalVat)]
      ]
        .map(
          ([label, val]) => `<div class="kpi-card"><span class="text-muted" style="font-size:0.78rem;">${escapeHtml(label)}</span><strong class="kpi-value">${escapeHtml(val)}</strong></div>`
        )
        .join('');
    }

    const breakdownEl = document.getElementById('expense-breakdowns');
    if (breakdownEl) {
      const renderPairs = (title, pairs) => `
        <div class="card" style="background:var(--color-surface-subtle);">
          <strong>${escapeHtml(title)}</strong>
          <ul style="margin:0.4rem 0 0;padding-inline-start:1.1rem;font-size:0.85rem;">
            ${pairs.length ? pairs.map(([k, v]) => `<li>${escapeHtml(k)}: <strong>${escapeHtml(formatCurrency(v))}</strong></li>`).join('') : '<li>None</li>'}
          </ul>
        </div>
      `;
      breakdownEl.innerHTML =
        renderPairs('By Month', s.byMonth) +
        renderPairs('By Category', s.byCategory) +
        renderPairs('By Project', s.byProject);
    }
  }

  function renderDetail(expenseId) {
    const exp = getExpenseById(expenseId);
    if (!detailCard || !exp) {
      if (detailCard) detailCard.hidden = true;
      return;
    }
    const fin = computeExpenseFinancials(exp);
    detailCard.hidden = false;
    detailCard.innerHTML = `
      <div class="toolbar-bar">
        <div>
          <h2 style="margin:0;font-size:1.1rem;">${escapeHtml(exp.id)} — ${escapeHtml(exp.supplier)}</h2>
          <div class="text-muted" style="font-size:0.85rem;">${escapeHtml(exp.category)} • Project: ${escapeHtml(projectMap.get(exp.projectId) || 'Company Overhead')} • VAT Review: ${escapeHtml(exp.vatReviewStatus)}</div>
        </div>
        <span class="badge badge-info">${escapeHtml(fin.paymentStatus)}</span>
      </div>
      <p style="margin:0.65rem 0;">${escapeHtml(exp.description || '')}</p>
      <div style="font-size:0.875rem;">
        Before VAT: <strong>${escapeHtml(formatCurrency(exp.amountBeforeVat))}</strong> |
        VAT: <strong>${escapeHtml(formatCurrency(exp.vatAmount))}</strong> |
        Total: <strong>${escapeHtml(formatCurrency(fin.total))}</strong> |
        Paid: <strong>${escapeHtml(formatCurrency(fin.amountPaid))}</strong> |
        Balance: <strong>${escapeHtml(formatCurrency(fin.balanceDue))}</strong>
      </div>
      <div style="margin-top:0.65rem;font-size:0.85rem;">
        <strong>Outgoing Payments</strong>
        ${
          exp.payments?.length
            ? `<ul style="margin:0.25rem 0 0;padding-inline-start:1.1rem;">${exp.payments
                .map((p) => `<li>${escapeHtml(p.id)} (${escapeHtml(p.date)}): ${escapeHtml(formatCurrency(p.amount))} via ${escapeHtml(p.method)} ${p.ref ? `[${escapeHtml(p.ref)}]` : ''}</li>`)
                .join('')}</ul>`
            : '<div class="text-muted">No outgoing payments logged yet.</div>'
        }
      </div>
    `;
  }

  function render() {
    const filtered = getFiltered();
    renderSummaries(filtered);

    const rows = filtered.map((exp) => {
      const fin = computeExpenseFinancials(exp);
      return {
        ...exp,
        projectLabel: projectMap.get(exp.projectId) || 'Overhead',
        total: fin.total,
        balanceDue: fin.balanceDue,
        paymentStatus: fin.paymentStatus
      };
    });

    renderTable(document.getElementById('expenses-table'), {
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'supplier', label: 'Supplier' },
        { key: 'category', label: 'Category' },
        { key: 'projectLabel', label: 'Project' },
        { key: 'total', label: 'Total', render: (v) => formatCurrency(v) },
        { key: 'balanceDue', label: 'Due', render: (v) => formatCurrency(v) },
        { key: 'paymentStatus', label: 'Status' },
        {
          key: 'dueDate',
          label: 'Due Date',
          render: (_, row) => {
            const w = getOverdueBadge(row);
            return `<span class="badge ${w.cls}">${escapeHtml(w.text)}</span>`;
          }
        },
        {
          key: 'actions',
          label: 'Actions',
          render: (_, row) => `
            <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" data-action="view" data-id="${escapeHtml(row.id)}">View</button>
              <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${escapeHtml(row.id)}">Edit</button>
              <button type="button" class="btn btn-gold btn-sm" data-action="pay" data-id="${escapeHtml(row.id)}">Pay</button>
            </div>
          `
        }
      ],
      rows,
      emptyMessage: 'No expenses match your filters'
    });
  }

  function openForm(exp = null) {
    if (!form || !formCard) return;
    form.reset();
    revokeReceipt();
    if (receiptPreview) receiptPreview.hidden = true;
    if (receiptNameLabel) receiptNameLabel.textContent = exp?.receiptName ? `Existing demo receipt: ${exp.receiptName}` : 'No receipt selected.';

    form.elements.id.value = exp?.id || '';
    form.elements.companyId.value = exp?.companyId || companies[0]?.id || 'cmp-1';
    form.elements.projectId.value = exp?.projectId || '';
    form.elements.supplier.value = exp?.supplier || '';
    form.elements.category.value = exp?.category || 'Materials';
    form.elements.description.value = exp?.description || '';
    form.elements.expenseDate.value = exp?.expenseDate || new Date().toISOString().slice(0, 10);
    form.elements.dueDate.value = exp?.dueDate || '';
    form.elements.amountBeforeVat.value = exp?.amountBeforeVat ?? 0;
    form.elements.vatAmount.value = exp?.vatAmount ?? 0;
    form.elements.vatReviewStatus.value = exp?.vatReviewStatus || 'Needs review';
    form.elements.paymentMethod.value = exp?.paymentMethod || 'Bank transfer';
    form.elements.reference.value = exp?.reference || '';
    form.elements.notes.value = exp?.notes || '';
    receiptName = exp?.receiptName || '';
    formCard.hidden = false;
  }

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const fd = new FormData(form);
    const supplier = String(fd.get('supplier') || '').trim();
    if (!supplier) {
      toast.show('Supplier name is required.');
      return;
    }
    const saved = saveExpense({
      id: String(fd.get('id') || ''),
      companyId: String(fd.get('companyId') || 'cmp-1'),
      projectId: String(fd.get('projectId') || ''),
      supplier,
      category: String(fd.get('category') || 'Miscellaneous'),
      description: String(fd.get('description') || '').trim(),
      expenseDate: String(fd.get('expenseDate') || ''),
      dueDate: String(fd.get('dueDate') || ''),
      amountBeforeVat: Number(fd.get('amountBeforeVat') || 0),
      vatAmount: Number(fd.get('vatAmount') || 0),
      vatReviewStatus: String(fd.get('vatReviewStatus') || 'Needs review'),
      paymentMethod: String(fd.get('paymentMethod') || 'Bank transfer'),
      reference: String(fd.get('reference') || '').trim(),
      receiptName,
      notes: String(fd.get('notes') || '').trim()
    });
    formCard.hidden = true;
    recordTelemetryEvent('expense_saved', saved.id);
    render();
    renderDetail(saved.id);
    toast.show(`Saved expense ${saved.id}.`);
  });

  document.getElementById('expenses-table')?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    if (action === 'view') {
      renderDetail(id);
    } else if (action === 'edit') {
      openForm(getExpenseById(id));
    } else if (action === 'pay') {
      const exp = getExpenseById(id);
      if (!exp) return;
      const fin = computeExpenseFinancials(exp);
      openPaymentModal(modalHost, {
        title: `Record Outgoing Payment — ${exp.id}`,
        balanceDue: fin.balanceDue,
        defaultMethod: exp.paymentMethod || 'Bank transfer',
        onSubmit: async (payload) => {
          if (!payload.ok) {
            toast.show(payload.error);
            return false;
          }
          const res = await postPaymentAtomicRpc(
            {
              companyId: exp.companyId,
              direction: 'Outgoing',
              targetType: 'expense',
              targetId: exp.id,
              amount: payload.amount,
              method: payload.method,
              reference: payload.reference,
              date: payload.date
            },
            () =>
              recordExpensePayment(exp.id, {
                amount: payload.amount,
                method: payload.method,
                ref: payload.reference,
                date: payload.date
              })
          );
          if (!res.ok) {
            toast.show(res.error);
            return false;
          }
          render();
          renderDetail(id);
          toast.show(`Recorded outgoing payment on ${exp.id}.`);
          return true;
        }
      });
    }
  });

  addBtn?.addEventListener('click', () => openForm(null));
  cancelBtn?.addEventListener('click', () => {
    if (formCard) formCard.hidden = true;
  });

  [companyFilter, categoryFilter, projectFilter, searchInput].forEach((el) => {
    el?.addEventListener('input', render);
    el?.addEventListener('change', render);
  });

  render();
}

initExpensesModule();