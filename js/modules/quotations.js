import { renderSidebar } from '../components/sidebar.js';
import { renderNavbar } from '../components/navbar.js';
import { createToastManager } from '../components/toast.js';
import { renderTable } from '../components/table.js';
import { listCompanies } from '../services/company-service.js';
import { listCustomers } from '../services/customer-service.js';
import { listProjects } from '../services/project-service.js';
import {
  listQuotations,
  getQuotationById,
  saveQuotation,
  duplicateQuotation
} from '../services/quotation-service.js';
import { formatCurrency } from '../utils/currency.js';
import { calculateLineItemTotals, calculateDocumentTotals } from '../utils/calculations.js';

function getExpiryWarning(q) {
  if (q.status === 'Accepted' || q.status === 'Rejected' || !q.expiryDate) {
    return { text: '—', badgeClass: 'badge-info' };
  }
  const today = new Date();
  const exp = new Date(`${q.expiryDate}T00:00:00`);
  const days = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
  if (days < 0) return { text: `Expired (${Math.abs(days)}d ago)`, badgeClass: 'badge-danger' };
  if (days <= 10) return { text: `Expires in ${days}d`, badgeClass: 'badge-warning' };
  return { text: 'Valid', badgeClass: 'badge-success' };
}

function initQuotationsModule() {
  const sidebarEl = document.getElementById('sidebar');
  const backdropEl = document.getElementById('sidebar-backdrop');
  renderSidebar(sidebarEl, { activeId: 'quotations' });

  function toggleSidebar() {
    sidebarEl?.classList.toggle('is-open');
    backdropEl?.classList.toggle('is-open');
  }
  backdropEl?.addEventListener('click', toggleSidebar);

  renderNavbar(document.getElementById('navbar'), {
    title: 'Quotation Management',
    breadcrumbs: ['Workspace', 'Quotations'],
    onToggleSidebar: toggleSidebar
  });

  const toast = createToastManager(document.getElementById('toast-region'));

  const companies = listCompanies();
  const customers = listCustomers();
  const projects = listProjects();
  const customerMap = new Map(customers.map((c) => [c.id, c.name]));
  const projectMap = new Map(projects.map((p) => [p.id, p.name]));

  const companyFilter = document.getElementById('company-filter');
  const statusFilter = document.getElementById('status-filter');
  const searchInput = document.getElementById('quotation-search');
  const addBtn = document.getElementById('add-quotation-btn');
  const formCard = document.getElementById('quotation-form-card');
  const form = document.getElementById('quotation-form');
  const cancelBtn = document.getElementById('cancel-quotation-btn');
  const itemsContainer = document.getElementById('line-items-container');
  const addItemBtn = document.getElementById('add-line-item-btn');
  const totalsPreview = document.getElementById('quotation-totals-preview');
  const previewCard = document.getElementById('quotation-preview-card');

  if (companyFilter) {
    companyFilter.innerHTML =
      '<option value="">All Companies (Demo)</option>' +
      companies.map((c) => `<option value="${c.id}">${c.legalName}</option>`).join('');
  }
  if (form?.elements.companyId) {
    form.elements.companyId.innerHTML = companies
      .map((c) => `<option value="${c.id}">${c.legalName}</option>`)
      .join('');
  }
  if (form?.elements.customerId) {
    form.elements.customerId.innerHTML = customers
      .map((c) => `<option value="${c.id}">${c.name}</option>`)
      .join('');
  }
  if (form?.elements.projectId) {
    form.elements.projectId.innerHTML =
      '<option value="">— No linked project —</option>' +
      projects.map((p) => `<option value="${p.id}">${p.code} — ${p.name}</option>`).join('');
  }

  let draftItems = [];

  function renderLineItemsEditor() {
    if (!itemsContainer) return;
    itemsContainer.innerHTML = draftItems
      .map((item, idx) => {
        const calc = calculateLineItemTotals(item, Number(form?.elements.standardVatRate?.value || 5));
        return `
          <div class="card" style="padding:0.75rem;background:var(--color-surface-subtle);" data-item-idx="${idx}">
            <div class="dashboard-grid-2" style="gap:0.65rem;">
              <div class="field" style="grid-column:1 / -1;">
                <label>Item #${idx + 1} Description</label>
                <input type="text" class="input" data-field="description" value="${item.description || ''}" />
              </div>
              <div class="field">
                <label>Qty / Unit</label>
                <div style="display:grid;grid-template-columns:1fr 90px;gap:0.4rem;">
                  <input type="number" min="0" step="0.01" class="input" data-field="quantity" value="${item.quantity ?? 1}" />
                  <input type="text" class="input" data-field="unit" value="${item.unit || 'Lot'}" />
                </div>
              </div>
              <div class="field">
                <label>Unit Price (AED)</label>
                <input type="number" min="0" step="0.01" class="input" data-field="unitPrice" value="${item.unitPrice ?? 0}" />
              </div>
              <div class="field">
                <label>Line Discount (AED)</label>
                <input type="number" min="0" step="0.01" class="input" data-field="discount" value="${item.discount ?? 0}" />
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
            </div>
            <div class="toolbar-bar" style="margin-top:0.5rem;">
              <strong style="font-size:0.85rem;">Line Total (incl. VAT): ${formatCurrency(calc.lineTotal)}</strong>
              <button type="button" class="btn btn-outline btn-sm" data-remove-item="${idx}">Remove</button>
            </div>
          </div>
        `;
      })
      .join('');
    updateTotalsPreview();
  }

  function updateTotalsPreview() {
    if (!totalsPreview) return;
    const docDiscount = Number(form?.elements.discount?.value || 0);
    const vatRate = Number(form?.elements.standardVatRate?.value || 5);
    const totals = calculateDocumentTotals(draftItems, docDiscount, vatRate);
    totalsPreview.innerHTML = `
      <div style="display:grid;gap:0.25rem;font-size:0.9rem;">
        <div>Subtotal: <strong>${formatCurrency(totals.subtotal)}</strong></div>
        <div>Total Discount: <strong>${formatCurrency(totals.discountAmount)}</strong></div>
        <div>Taxable Amount: <strong>${formatCurrency(totals.taxableAmount)}</strong></div>
        <div>VAT (${vatRate}% std demo): <strong>${formatCurrency(totals.vatAmount)}</strong></div>
        <div style="font-size:1.05rem;">Grand Total: <strong>${formatCurrency(totals.grandTotal)}</strong></div>
      </div>
    `;
  }

  function renderPreview(quotation) {
    if (!previewCard || !quotation) {
      if (previewCard) previewCard.hidden = true;
      return;
    }
    const totals = calculateDocumentTotals(quotation.items, quotation.discount, quotation.standardVatRate);
    previewCard.hidden = false;
    previewCard.innerHTML = `
      <div class="toolbar-bar no-print" style="margin-bottom:1rem;">
        <span class="badge badge-warning">QUOTATION — NOT AN INVOICE</span>
        <div class="filter-group">
          <button type="button" class="btn btn-outline btn-sm" id="print-quotation-btn">Print / Save PDF (A4)</button>
          <button type="button" class="btn btn-gold btn-sm" id="prepare-invoice-btn">Prepare Invoice (Stage 09)</button>
        </div>
      </div>
      <div style="border:1px solid var(--color-border);padding:1.5rem;border-radius:8px;">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:1rem;">
          <div>
            <h2 style="margin:0;">QUOTATION</h2>
            <div class="text-muted" style="font-size:0.85rem;">This document is a commercial quotation, not a tax invoice.</div>
          </div>
          <div style="font-size:0.875rem;text-align:end;">
            <div><strong>${quotation.number}</strong></div>
            <div>Issue Date: ${quotation.issueDate || '—'}</div>
            <div>Expiry Date: ${quotation.expiryDate || '—'}</div>
            <div>Status: ${quotation.status}</div>
          </div>
        </div>
        <hr style="border:0;border-top:1px solid var(--color-border);margin:1rem 0;" />
        <div style="font-size:0.9rem;margin-bottom:1rem;">
          <div><strong>Customer:</strong> ${customerMap.get(quotation.customerId) || quotation.customerId}</div>
          <div><strong>Project:</strong> ${projectMap.get(quotation.projectId) || '—'}</div>
          <div><strong>Subject:</strong> ${quotation.subject || '—'}</div>
          <p class="text-muted" style="margin:0.4rem 0 0;">${quotation.introduction || ''}</p>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>#</th><th>Description</th><th>Qty</th><th>Unit Price</th><th>Tax</th><th>Total</th></tr></thead>
            <tbody>
              ${(quotation.items || [])
                .map((item, i) => {
                  const c = calculateLineItemTotals(item, quotation.standardVatRate);
                  return `<tr>
                    <td>${i + 1}</td>
                    <td>${item.description}</td>
                    <td>${item.quantity} ${item.unit || ''}</td>
                    <td>${formatCurrency(item.unitPrice)}</td>
                    <td>${item.taxCategory}</td>
                    <td>${formatCurrency(c.lineTotal)}</td>
                  </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
        <div style="margin-top:1rem;text-align:end;font-size:0.9rem;">
          <div>Subtotal: ${formatCurrency(totals.subtotal)}</div>
          <div>Discount: ${formatCurrency(totals.discountAmount)}</div>
          <div>Taxable Amount: ${formatCurrency(totals.taxableAmount)}</div>
          <div>VAT: ${formatCurrency(totals.vatAmount)}</div>
          <div style="font-size:1.1rem;margin-top:0.25rem;"><strong>Grand Total: ${formatCurrency(totals.grandTotal)}</strong></div>
        </div>
        <div style="margin-top:1rem;font-size:0.85rem;" class="text-muted">
          <div><strong>Notes:</strong> ${quotation.notes || '—'}</div>
          <div><strong>Terms:</strong> ${quotation.terms || '—'}</div>
        </div>
      </div>
    `;

    document.getElementById('print-quotation-btn')?.addEventListener('click', () => window.print());
    document.getElementById('prepare-invoice-btn')?.addEventListener('click', () => {
      toast.show(`Quotation ${quotation.number} queued for Stage 09 Invoice Conversion workflow.`);
    });
  }

  function getFiltered() {
    const companyId = companyFilter?.value || '';
    const status = statusFilter?.value || '';
    const q = String(searchInput?.value || '').trim().toLowerCase();

    return listQuotations({ companyId }).filter((item) => {
      if (status && item.status !== status) return false;
      if (q) {
        const cust = customerMap.get(item.customerId) || '';
        const hay = `${item.number} ${item.subject} ${cust}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function render() {
    const rows = getFiltered().map((q) => {
      const totals = calculateDocumentTotals(q.items, q.discount, q.standardVatRate);
      return {
        ...q,
        customerName: customerMap.get(q.customerId) || q.customerId,
        grandTotal: totals.grandTotal
      };
    });

    renderTable(document.getElementById('quotations-table'), {
      columns: [
        { key: 'number', label: 'Quotation #' },
        { key: 'customerName', label: 'Customer' },
        { key: 'subject', label: 'Subject' },
        { key: 'grandTotal', label: 'Total (AED)', render: (v) => formatCurrency(v) },
        { key: 'status', label: 'Status' },
        {
          key: 'expiryDate',
          label: 'Expiry',
          render: (_, row) => {
            const w = getExpiryWarning(row);
            return `<span class="badge ${w.badgeClass}">${w.text}</span>`;
          }
        },
        {
          key: 'actions',
          label: 'Actions',
          render: (_, row) => `
            <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" data-action="preview" data-id="${row.id}">Preview</button>
              <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${row.id}">Edit</button>
              <button type="button" class="btn btn-outline btn-sm" data-action="duplicate" data-id="${row.id}">Duplicate</button>
            </div>
          `
        }
      ],
      rows,
      emptyMessage: 'No quotations match your filters'
    });
  }

  function openForm(quotation = null) {
    if (!form || !formCard) return;
    form.reset();
    form.elements.id.value = quotation?.id || '';
    form.elements.number.value = quotation?.number || '';
    form.elements.companyId.value = quotation?.companyId || companies[0]?.id || 'cmp-1';
    form.elements.customerId.value = quotation?.customerId || customers[0]?.id || 'CUS-001';
    form.elements.projectId.value = quotation?.projectId || '';
    form.elements.issueDate.value = quotation?.issueDate || new Date().toISOString().slice(0, 10);
    form.elements.expiryDate.value = quotation?.expiryDate || '';
    form.elements.subject.value = quotation?.subject || '';
    form.elements.introduction.value = quotation?.introduction || '';
    form.elements.discount.value = quotation?.discount ?? 0;
    form.elements.standardVatRate.value = quotation?.standardVatRate ?? 5;
    form.elements.status.value = quotation?.status || 'Draft';
    form.elements.notes.value = quotation?.notes || '';
    form.elements.terms.value = quotation?.terms || '';

    draftItems =
      quotation?.items?.length
        ? structuredClone(quotation.items)
        : [{ description: '', quantity: 1, unit: 'Lot', unitPrice: 0, discount: 0, taxCategory: 'standard' }];

    formCard.hidden = false;
    renderLineItemsEditor();
  }

  itemsContainer?.addEventListener('input', (event) => {
    const rowEl = event.target.closest('[data-item-idx]');
    const field = event.target.getAttribute('data-field');
    if (!rowEl || !field) return;
    const idx = Number(rowEl.dataset.itemIdx);
    if (!draftItems[idx]) return;
    draftItems[idx][field] =
      event.target.type === 'number' ? Number(event.target.value || 0) : event.target.value;
    updateTotalsPreview();
  });

  itemsContainer?.addEventListener('change', (event) => {
    const rowEl = event.target.closest('[data-item-idx]');
    const field = event.target.getAttribute('data-field');
    if (!rowEl || !field) return;
    const idx = Number(rowEl.dataset.itemIdx);
    if (!draftItems[idx]) return;
    draftItems[idx][field] = event.target.value;
    renderLineItemsEditor();
  });

  itemsContainer?.addEventListener('click', (event) => {
    const rmBtn = event.target.closest('button[data-remove-item]');
    if (!rmBtn) return;
    const idx = Number(rmBtn.dataset.removeItem);
    draftItems.splice(idx, 1);
    renderLineItemsEditor();
  });

  addItemBtn?.addEventListener('click', () => {
    draftItems.push({ description: '', quantity: 1, unit: 'Unit', unitPrice: 0, discount: 0, taxCategory: 'standard' });
    renderLineItemsEditor();
  });

  form?.elements.discount?.addEventListener('input', updateTotalsPreview);
  form?.elements.standardVatRate?.addEventListener('input', updateTotalsPreview);

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const fd = new FormData(form);
    const subject = String(fd.get('subject') || '').trim();
    if (!subject) {
      toast.show('Quotation subject is required.');
      return;
    }
    const saved = saveQuotation({
      id: String(fd.get('id') || ''),
      number: String(fd.get('number') || '').trim(),
      companyId: String(fd.get('companyId') || 'cmp-1'),
      customerId: String(fd.get('customerId') || 'CUS-001'),
      projectId: String(fd.get('projectId') || ''),
      issueDate: String(fd.get('issueDate') || ''),
      expiryDate: String(fd.get('expiryDate') || ''),
      currency: 'AED',
      subject,
      introduction: String(fd.get('introduction') || '').trim(),
      discount: Number(fd.get('discount') || 0),
      standardVatRate: Number(fd.get('standardVatRate') || 5),
      status: String(fd.get('status') || 'Draft'),
      notes: String(fd.get('notes') || '').trim(),
      terms: String(fd.get('terms') || '').trim(),
      items: draftItems
    });
    formCard.hidden = true;
    render();
    renderPreview(saved);
    toast.show(`Saved quotation ${saved.number} in session memory.`);
  });

  document.getElementById('quotations-table')?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    if (action === 'preview') {
      const q = getQuotationById(id);
      if (q) renderPreview(q);
    } else if (action === 'edit') {
      const q = getQuotationById(id);
      if (q) openForm(q);
    } else if (action === 'duplicate') {
      const copy = duplicateQuotation(id);
      if (copy) {
        render();
        toast.show(`Duplicated as draft ${copy.number}.`);
      }
    }
  });

  addBtn?.addEventListener('click', () => openForm(null));
  cancelBtn?.addEventListener('click', () => {
    if (formCard) formCard.hidden = true;
  });

  [companyFilter, statusFilter, searchInput].forEach((el) => {
    el?.addEventListener('input', render);
    el?.addEventListener('change', render);
  });

  render();
}

initQuotationsModule();