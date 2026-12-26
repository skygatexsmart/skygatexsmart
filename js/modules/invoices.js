import { renderSidebar } from '../components/sidebar.js';
import { renderNavbar } from '../components/navbar.js';
import { createToastManager } from '../components/toast.js';
import { renderTable } from '../components/table.js';
import { openPaymentModal } from '../components/payment-modal.js';
import { listCompanies } from '../services/company-service.js';
import { listCustomers } from '../services/customer-service.js';
import { listProjects } from '../services/project-service.js';
import { listQuotations } from '../services/quotation-service.js';
import {
  listInvoices,
  getInvoiceById,
  saveInvoice,
  duplicateInvoice,
  createInvoiceFromQuotation,
  recordInvoicePayment,
  computeInvoiceFinancials
} from '../services/invoice-service.js';
import { postPaymentAtomicRpc } from '../services/supabase-repository.js';
import { recordTelemetryEvent } from '../services/telemetry-service.js';
import { formatCurrency } from '../utils/currency.js';
import { calculateLineItemTotals } from '../utils/calculations.js';
import { escapeHtml } from '../utils/sanitize.js';

function getDueWarning(inv) {
  const fin = computeInvoiceFinancials(inv);
  if (inv.status === 'Paid' || inv.status === 'Cancelled' || fin.outstandingBalance <= 0.01 || !inv.dueDate) {
    return { text: '—', badgeClass: 'badge-info' };
  }
  const today = new Date();
  const due = new Date(`${inv.dueDate}T00:00:00`);
  const days = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
  if (days < 0) return { text: `Overdue (${Math.abs(days)}d)`, badgeClass: 'badge-danger' };
  if (days <= 7) return { text: `Due in ${days}d`, badgeClass: 'badge-warning' };
  return { text: 'On Track', badgeClass: 'badge-success' };
}

function initInvoicesModule() {
  const sidebarEl = document.getElementById('sidebar');
  const backdropEl = document.getElementById('sidebar-backdrop');
  renderSidebar(sidebarEl, { activeId: 'invoices' });

  function toggleSidebar() {
    sidebarEl?.classList.toggle('is-open');
    backdropEl?.classList.toggle('is-open');
  }
  backdropEl?.addEventListener('click', toggleSidebar);

  renderNavbar(document.getElementById('navbar'), {
    title: 'Invoice Management',
    breadcrumbs: ['Workspace', 'Invoices'],
    onToggleSidebar: toggleSidebar
  });

  const toast = createToastManager(document.getElementById('toast-region'));
  const modalHost = document.getElementById('payment-modal-host');

  const companies = listCompanies();
  const customers = listCustomers();
  const projects = listProjects();
  const quotations = listQuotations();

  const customerMap = new Map(customers.map((c) => [c.id, c.name]));
  const projectMap = new Map(projects.map((p) => [p.id, p.name]));

  const companyFilter = document.getElementById('company-filter');
  const statusFilter = document.getElementById('status-filter');
  const searchInput = document.getElementById('invoice-search');
  const fromQuoteSelect = document.getElementById('from-quotation-select');
  const fromQuoteBtn = document.getElementById('create-from-quote-btn');
  const progressBtn = document.getElementById('create-progress-btn');
  const addBtn = document.getElementById('add-invoice-btn');

  const formCard = document.getElementById('invoice-form-card');
  const form = document.getElementById('invoice-form');
  const cancelBtn = document.getElementById('cancel-invoice-btn');
  const itemsContainer = document.getElementById('inv-items-container');
  const addItemBtn = document.getElementById('add-inv-item-btn');
  const previewCard = document.getElementById('invoice-preview-card');

  if (companyFilter) {
    companyFilter.innerHTML =
      '<option value="">All Companies (Demo)</option>' +
      companies.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.legalName)}</option>`).join('');
  }
  if (fromQuoteSelect) {
    fromQuoteSelect.innerHTML =
      '<option value="">Select quotation...</option>' +
      quotations.map((q) => `<option value="${escapeHtml(q.id)}">${escapeHtml(q.number)} — ${escapeHtml(q.subject)}</option>`).join('');
  }
  if (form?.elements.companyId) {
    form.elements.companyId.innerHTML = companies.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.legalName)}</option>`).join('');
  }
  if (form?.elements.customerId) {
    form.elements.customerId.innerHTML = customers.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join('');
  }
  if (form?.elements.projectId) {
    form.elements.projectId.innerHTML =
      '<option value="">— No linked project —</option>' +
      projects.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.code)} — ${escapeHtml(p.name)}</option>`).join('');
  }

  let draftItems = [];

  function renderDraftItems() {
    if (!itemsContainer) return;
    const vatRate = Number(form?.elements.standardVatRate?.value || 5);
    itemsContainer.innerHTML = draftItems
      .map((item, idx) => {
        const calc = calculateLineItemTotals(item, vatRate);
        return `
          <div class="card" style="padding:0.75rem;background:var(--color-surface-subtle);" data-idx="${idx}">
            <div class="dashboard-grid-2" style="gap:0.65rem;">
              <div class="field" style="grid-column:1 / -1;">
                <label>Line #${idx + 1} Description</label>
                <input type="text" class="input" data-field="description" value="${escapeHtml(item.description || '')}" />
              </div>
              <div class="field">
                <label>Qty / Unit</label>
                <div style="display:grid;grid-template-columns:1fr 90px;gap:0.4rem;">
                  <input type="number" min="0" step="0.01" class="input" data-field="quantity" value="${Number(item.quantity ?? 1)}" />
                  <input type="text" class="input" data-field="unit" value="${escapeHtml(item.unit || 'Lot')}" />
                </div>
              </div>
              <div class="field">
                <label>Unit Price (AED)</label>
                <input type="number" min="0" step="0.01" class="input" data-field="unitPrice" value="${Number(item.unitPrice ?? 0)}" />
              </div>
              <div class="field">
                <label>Tax Category</label>
                <select class="select" data-field="taxCategory">
                  <option value="standard" ${item.taxCategory === 'standard' ? 'selected' : ''}>Standard-rated (5%)</option>
                  <option value="zero" ${item.taxCategory === 'zero' ? 'selected' : ''}>Zero-rated (0%)</option>
                  <option value="exempt" ${item.taxCategory === 'exempt' ? 'selected' : ''}>Exempt (0%)</option>
                  <option value="outside_scope" ${item.taxCategory === 'outside_scope' ? 'selected' : ''}>Outside scope</option>
                </select>
              </div>
              <div class="field">
                <label>Line Total (incl. VAT)</label>
                <input type="text" class="input" readonly value="${escapeHtml(formatCurrency(calc.lineTotal))}" />
              </div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" style="margin-top:0.5rem;" data-remove-idx="${idx}">Remove</button>
          </div>
        `;
      })
      .join('');
  }

  function renderPreview(invoice) {
    if (!previewCard || !invoice) {
      if (previewCard) previewCard.hidden = true;
      return;
    }
    const fin = computeInvoiceFinancials(invoice);
    previewCard.hidden = false;
    previewCard.innerHTML = `
      <div class="toolbar-bar no-print" style="margin-bottom:1rem;">
        <div class="filter-group">
          <span class="badge badge-info">${escapeHtml(invoice.type)} Invoice</span>
          <span class="badge badge-warning">Electronic invoicing: Not connected / Future integration</span>
        </div>
        <button type="button" class="btn btn-outline btn-sm" id="print-invoice-btn">Print Invoice</button>
      </div>
      <div style="border:1px solid var(--color-border);padding:1.5rem;border-radius:8px;">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:1rem;">
          <div>
            <h2 style="margin:0;">INVOICE (PRINT PREVIEW)</h2>
            <div class="text-muted" style="font-size:0.85rem;">Ordinary printable record only — not an FTA-accredited e-invoice submission.</div>
          </div>
          <div style="text-align:end;font-size:0.875rem;">
            <div><strong>${escapeHtml(invoice.number)}</strong></div>
            <div>Status: ${escapeHtml(invoice.status)}</div>
            <div>Issue: ${escapeHtml(invoice.issueDate || '—')} | Due: ${escapeHtml(invoice.dueDate || '—')}</div>
            <div>Ref: ${escapeHtml(invoice.internalRef || '—')}</div>
          </div>
        </div>
        <hr style="border:0;border-top:1px solid var(--color-border);margin:1rem 0;" />
        <div style="font-size:0.9rem;margin-bottom:1rem;">
          <div><strong>Customer:</strong> ${escapeHtml(customerMap.get(invoice.customerId) || invoice.customerId)}</div>
          <div><strong>Project:</strong> ${escapeHtml(projectMap.get(invoice.projectId) || '—')}</div>
          <div><strong>Quotation Ref:</strong> ${escapeHtml(invoice.quotationId || '—')}</div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Description</th><th>Qty</th><th>Unit Price</th><th>Tax</th><th>Line Total</th></tr></thead>
            <tbody>
              ${(invoice.items || [])
                .map((it) => {
                  const c = calculateLineItemTotals(it, invoice.standardVatRate);
                  return `<tr><td>${escapeHtml(it.description)}</td><td>${Number(it.quantity)} ${escapeHtml(it.unit || '')}</td><td>${escapeHtml(formatCurrency(it.unitPrice))}</td><td>${escapeHtml(it.taxCategory)}</td><td>${escapeHtml(formatCurrency(c.lineTotal))}</td></tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
        <div class="dashboard-grid-2" style="margin-top:1rem;">
          <div>
            <strong>Payment History</strong>
            ${
              invoice.payments?.length
                ? `<ul style="margin:0.35rem 0 0;padding-inline-start:1.1rem;font-size:0.85rem;">${invoice.payments
                    .map((p) => `<li>${escapeHtml(p.id)} (${escapeHtml(p.date)}): ${escapeHtml(formatCurrency(p.amount))} via ${escapeHtml(p.method)} ${p.ref ? `[${escapeHtml(p.ref)}]` : ''}</li>`)
                    .join('')}</ul>`
                : '<div class="text-muted" style="font-size:0.85rem;">No payments recorded yet.</div>'
            }
          </div>
          <div style="text-align:end;font-size:0.9rem;">
            <div>Subtotal: ${escapeHtml(formatCurrency(fin.subtotal))}</div>
            <div>Discount: ${escapeHtml(formatCurrency(fin.discountAmount))}</div>
            <div>Taxable: ${escapeHtml(formatCurrency(fin.taxableAmount))}</div>
            <div>VAT: ${escapeHtml(formatCurrency(fin.vatAmount))}</div>
            <div><strong>Total: ${escapeHtml(formatCurrency(fin.grandTotal))}</strong></div>
            <div>Paid: ${escapeHtml(formatCurrency(fin.amountPaid))}</div>
            <div style="font-size:1.05rem;"><strong>Balance Due: ${escapeHtml(formatCurrency(fin.outstandingBalance))}</strong></div>
          </div>
        </div>
      </div>
    `;
    document.getElementById('print-invoice-btn')?.addEventListener('click', () => window.print());
  }

  function render() {
    const companyId = companyFilter?.value || '';
    const status = statusFilter?.value || '';
    const q = String(searchInput?.value || '').trim().toLowerCase();

    const filtered = listInvoices({ companyId }).filter((inv) => {
      if (status && inv.status !== status) return false;
      if (q) {
        const cust = customerMap.get(inv.customerId) || '';
        const hay = `${inv.number} ${inv.type} ${inv.internalRef} ${cust}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const totalReceivables = filtered.reduce(
      (sum, inv) => (inv.status === 'Cancelled' ? sum : sum + computeInvoiceFinancials(inv).outstandingBalance),
      0
    );
    const kpiEl = document.getElementById('invoices-receivables-kpi');
    if (kpiEl) kpiEl.textContent = formatCurrency(totalReceivables);

    const rows = filtered.map((inv) => {
      const fin = computeInvoiceFinancials(inv);
      return {
        ...inv,
        customerName: customerMap.get(inv.customerId) || inv.customerId,
        grandTotal: fin.grandTotal,
        outstandingBalance: fin.outstandingBalance
      };
    });

    renderTable(document.getElementById('invoices-table'), {
      columns: [
        { key: 'number', label: 'Invoice #' },
        { key: 'type', label: 'Type' },
        { key: 'customerName', label: 'Customer' },
        { key: 'grandTotal', label: 'Total', render: (v) => formatCurrency(v) },
        { key: 'outstandingBalance', label: 'Balance', render: (v) => formatCurrency(v) },
        { key: 'status', label: 'Status' },
        {
          key: 'dueDate',
          label: 'Due',
          render: (_, row) => {
            const w = getDueWarning(row);
            return `<span class="badge ${w.badgeClass}">${escapeHtml(w.text)}</span>`;
          }
        },
        {
          key: 'actions',
          label: 'Actions',
          render: (_, row) => `
            <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" data-action="view" data-id="${escapeHtml(row.id)}">View</button>
              <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${escapeHtml(row.id)}">Edit</button>
              <button type="button" class="btn btn-outline btn-sm" data-action="duplicate" data-id="${escapeHtml(row.id)}">Duplicate</button>
              <button type="button" class="btn btn-gold btn-sm" data-action="pay" data-id="${escapeHtml(row.id)}">Log Payment</button>
            </div>
          `
        }
      ],
      rows,
      emptyMessage: 'No invoices match your filters'
    });
  }

  function openForm(invoice = null, forcedType = '') {
    if (!form || !formCard) return;
    form.reset();
    form.elements.id.value = invoice?.id || '';
    form.elements.number.value = invoice?.number || '';
    form.elements.type.value = forcedType || invoice?.type || 'Standard';
    form.elements.status.value = invoice?.status || 'Draft';
    form.elements.companyId.value = invoice?.companyId || companies[0]?.id || 'cmp-1';
    form.elements.customerId.value = invoice?.customerId || customers[0]?.id || 'CUS-001';
    form.elements.projectId.value = invoice?.projectId || '';
    form.elements.quotationId.value = invoice?.quotationId || '';
    form.elements.issueDate.value = invoice?.issueDate || new Date().toISOString().slice(0, 10);
    form.elements.dueDate.value = invoice?.dueDate || '';
    form.elements.discount.value = invoice?.discount ?? 0;
    form.elements.standardVatRate.value = invoice?.standardVatRate ?? 5;
    form.elements.internalRef.value = invoice?.internalRef || '';
    form.elements.notes.value = invoice?.notes || '';
    form.elements.terms.value = invoice?.terms || 'Net 30.';

    draftItems = invoice?.items?.length
      ? structuredClone(invoice.items)
      : [{ description: '', quantity: 1, unit: 'Lot', unitPrice: 0, discount: 0, taxCategory: 'standard' }];

    formCard.hidden = false;
    renderDraftItems();
  }

  itemsContainer?.addEventListener('input', (event) => {
    const rowEl = event.target.closest('[data-idx]');
    const field = event.target.getAttribute('data-field');
    if (!rowEl || !field) return;
    const idx = Number(rowEl.dataset.idx);
    if (!draftItems[idx]) return;
    draftItems[idx][field] = event.target.type === 'number' ? Number(event.target.value || 0) : event.target.value;
  });

  itemsContainer?.addEventListener('change', (event) => {
    const rowEl = event.target.closest('[data-idx]');
    const field = event.target.getAttribute('data-field');
    if (!rowEl || !field) return;
    const idx = Number(rowEl.dataset.idx);
    if (!draftItems[idx]) return;
    draftItems[idx][field] = event.target.value;
    renderDraftItems();
  });

  itemsContainer?.addEventListener('click', (event) => {
    const rm = event.target.closest('button[data-remove-idx]');
    if (!rm) return;
    draftItems.splice(Number(rm.dataset.removeIdx), 1);
    renderDraftItems();
  });

  addItemBtn?.addEventListener('click', () => {
    draftItems.push({ description: '', quantity: 1, unit: 'Lot', unitPrice: 0, discount: 0, taxCategory: 'standard' });
    renderDraftItems();
  });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const fd = new FormData(form);
    const saved = saveInvoice({
      id: String(fd.get('id') || ''),
      number: String(fd.get('number') || '').trim(),
      type: String(fd.get('type') || 'Standard'),
      status: String(fd.get('status') || 'Draft'),
      companyId: String(fd.get('companyId') || 'cmp-1'),
      customerId: String(fd.get('customerId') || 'CUS-001'),
      projectId: String(fd.get('projectId') || ''),
      quotationId: String(fd.get('quotationId') || ''),
      issueDate: String(fd.get('issueDate') || ''),
      dueDate: String(fd.get('dueDate') || ''),
      discount: Number(fd.get('discount') || 0),
      standardVatRate: Number(fd.get('standardVatRate') || 5),
      internalRef: String(fd.get('internalRef') || '').trim(),
      notes: String(fd.get('notes') || '').trim(),
      terms: String(fd.get('terms') || '').trim(),
      items: draftItems
    });
    formCard.hidden = true;
    recordTelemetryEvent('invoice_saved', saved.id);
    render();
    renderPreview(saved);
    toast.show(`Saved invoice ${saved.number}.`);
  });

  document.getElementById('invoices-table')?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    if (action === 'view') {
      renderPreview(getInvoiceById(id));
    } else if (action === 'edit') {
      openForm(getInvoiceById(id));
    } else if (action === 'duplicate') {
      const copy = duplicateInvoice(id);
      if (copy) {
        render();
        toast.show(`Duplicated as draft ${copy.number}.`);
      }
    } else if (action === 'pay') {
      const inv = getInvoiceById(id);
      if (!inv) return;
      const fin = computeInvoiceFinancials(inv);
      openPaymentModal(modalHost, {
        title: `Log Incoming Payment — ${inv.number}`,
        balanceDue: fin.outstandingBalance,
        onSubmit: async (payload) => {
          if (!payload.ok) {
            toast.show(payload.error);
            return false;
          }
          const res = await postPaymentAtomicRpc(
            {
              companyId: inv.companyId,
              direction: 'Incoming',
              targetType: 'invoice',
              targetId: inv.id,
              amount: payload.amount,
              method: payload.method,
              reference: payload.reference,
              date: payload.date
            },
            () =>
              recordInvoicePayment(inv.id, {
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
          const updated = getInvoiceById(inv.id) || res.invoice;
          render();
          renderPreview(updated);
          toast.show(`Recorded payment on ${inv.number}.`);
          return true;
        }
      });
    }
  });

  fromQuoteBtn?.addEventListener('click', () => {
    const qId = fromQuoteSelect?.value || '';
    const quote = quotations.find((q) => q.id === qId);
    if (!quote) {
      toast.show('Select a quotation first.');
      return;
    }
    const created = createInvoiceFromQuotation(quote);
    render();
    renderPreview(created);
    toast.show(`Created draft invoice ${created.number} from ${quote.number}.`);
  });

  progressBtn?.addEventListener('click', () => openForm(null, 'Progress'));
  addBtn?.addEventListener('click', () => openForm(null, 'Standard'));
  cancelBtn?.addEventListener('click', () => {
    if (formCard) formCard.hidden = true;
  });

  [companyFilter, statusFilter, searchInput].forEach((el) => {
    el?.addEventListener('input', render);
    el?.addEventListener('change', render);
  });

  render();
}

initInvoicesModule();