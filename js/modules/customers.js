import { renderSidebar } from '../components/sidebar.js';
import { renderNavbar } from '../components/navbar.js';
import { createToastManager } from '../components/toast.js';
import { renderTable } from '../components/table.js';
import { renderPagination } from '../components/pagination.js';
import { listCompanies } from '../services/company-service.js';
import {
  listCustomers,
  getCustomerById,
  saveCustomer,
  setCustomerStatus
} from '../services/customer-service.js';
import { formatCurrency } from '../utils/currency.js';
import { downloadCsv } from '../utils/export.js';

const PAGE_SIZE = 5;

function initCustomersModule() {
  const sidebarEl = document.getElementById('sidebar');
  const backdropEl = document.getElementById('sidebar-backdrop');
  renderSidebar(sidebarEl, { activeId: 'customers' });

  function toggleSidebar() {
    sidebarEl?.classList.toggle('is-open');
    backdropEl?.classList.toggle('is-open');
  }
  backdropEl?.addEventListener('click', toggleSidebar);

  renderNavbar(document.getElementById('navbar'), {
    title: 'Customer Management',
    breadcrumbs: ['Workspace', 'Customers'],
    onToggleSidebar: toggleSidebar
  });

  const toast = createToastManager(document.getElementById('toast-region'));

  const companyFilter = document.getElementById('company-filter');
  const searchInput = document.getElementById('customer-search');
  const typeFilter = document.getElementById('type-filter');
  const statusFilter = document.getElementById('status-filter');
  const addBtn = document.getElementById('add-customer-btn');
  const exportBtn = document.getElementById('export-csv-btn');
  const formCard = document.getElementById('customer-form-card');
  const form = document.getElementById('customer-form');
  const cancelFormBtn = document.getElementById('cancel-customer-btn');
  const detailCard = document.getElementById('customer-detail-card');

  const companies = listCompanies();
  if (companyFilter) {
    companyFilter.innerHTML =
      '<option value="">All Companies (Demo)</option>' +
      companies.map((c) => `<option value="${c.id}">${c.legalName}</option>`).join('');
  }

  let state = {
    page: 1,
    sortKey: 'name',
    sortDir: 'asc',
    selectedId: ''
  };

  function getFilteredCustomers() {
    const companyId = companyFilter?.value || '';
    const q = String(searchInput?.value || '').trim().toLowerCase();
    const type = typeFilter?.value || '';
    const status = statusFilter?.value || '';

    const rows = listCustomers({ companyId }).filter((c) => {
      if (type && c.type !== type) return false;
      if (status && c.status !== status) return false;
      if (q) {
        const hay = `${c.id} ${c.name} ${c.contactPerson} ${c.email} ${c.emirate}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    rows.sort((a, b) => {
      const av = String(a[state.sortKey] ?? '').toLowerCase();
      const bv = String(b[state.sortKey] ?? '').toLowerCase();
      const cmp = av.localeCompare(bv);
      return state.sortDir === 'asc' ? cmp : -cmp;
    });

    return rows;
  }

  function renderDetail(customerId) {
    const customer = getCustomerById(customerId);
    if (!customer || !detailCard) {
      if (detailCard) detailCard.hidden = true;
      return;
    }

    detailCard.hidden = false;
    const renderList = (items) =>
      items && items.length
        ? `<ul style="margin:0.25rem 0 0;padding-inline-start:1.1rem;">${items.map((x) => `<li>${x}</li>`).join('')}</ul>`
        : '<div class="text-muted">None recorded in demo.</div>';

    detailCard.innerHTML = `
      <div class="toolbar-bar">
        <div>
          <h2 style="margin:0;font-size:1.15rem;">${customer.name} (${customer.id})</h2>
          <div class="text-muted" style="font-size:0.85rem;">${customer.type} • ${customer.emirate || '—'} • Created ${customer.createdDate}</div>
        </div>
        <span class="badge ${customer.status === 'Active' ? 'badge-success' : 'badge-warning'}">${customer.status}</span>
      </div>
      <div class="dashboard-grid-2" style="margin-top:0.85rem;">
        <div class="card" style="background:var(--color-surface-subtle);">
          <strong>Contact &amp; Tax Info</strong>
          <div style="font-size:0.875rem;margin-top:0.35rem;">
            <div>Contact: ${customer.contactPerson || '—'}</div>
            <div>Email: ${customer.email || '—'} | Tel: ${customer.telephone || '—'}</div>
            <div>TRN: ${customer.trn || '—'} | Trade Licence: ${customer.tradeLicenceNumber || '—'}</div>
            <div>Terms: ${customer.paymentTerms} | Credit Limit: ${formatCurrency(customer.creditLimit)}</div>
            <div>Outstanding Balance: <strong>${formatCurrency(customer.outstandingBalance)}</strong></div>
          </div>
        </div>
        <div class="card" style="background:var(--color-surface-subtle);">
          <strong>Related Records (Demo)</strong>
          <div style="font-size:0.85rem;margin-top:0.35rem;">
            <div>Projects: ${renderList(customer.projects)}</div>
            <div style="margin-top:0.35rem;">Quotations: ${renderList(customer.quotations)}</div>
            <div style="margin-top:0.35rem;">Invoices: ${renderList(customer.invoices)}</div>
            <div style="margin-top:0.35rem;">Payment History: ${renderList(customer.payments)}</div>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const filtered = getFilteredCustomers();
    const start = (state.page - 1) * PAGE_SIZE;
    const pageRows = filtered.slice(start, start + PAGE_SIZE);

    renderTable(document.getElementById('customers-table'), {
      columns: [
        { key: 'id', label: 'ID', sortable: true },
        { key: 'name', label: 'Customer', sortable: true },
        { key: 'type', label: 'Type', sortable: true },
        { key: 'emirate', label: 'Emirate', sortable: true },
        {
          key: 'outstandingBalance',
          label: 'Balance',
          sortable: true,
          render: (v) => formatCurrency(v)
        },
        { key: 'status', label: 'Status', sortable: true },
        {
          key: 'actions',
          label: 'Actions',
          render: (_, row) => `
            <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" data-action="view" data-id="${row.id}">View</button>
              <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${row.id}">Edit</button>
              <button type="button" class="btn btn-outline btn-sm" data-action="toggle-status" data-id="${row.id}">${row.status === 'Active' ? 'Archive' : 'Restore'}</button>
            </div>
          `
        }
      ],
      rows: pageRows,
      sortKey: state.sortKey,
      sortDir: state.sortDir,
      onSort: (key) => {
        if (state.sortKey === key) {
          state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          state.sortKey = key;
          state.sortDir = 'asc';
        }
        render();
      },
      emptyMessage: 'No customers match your filters'
    });

    renderPagination(document.getElementById('customers-pagination'), {
      page: state.page,
      pageSize: PAGE_SIZE,
      totalItems: filtered.length,
      onPageChange: (nextPage) => {
        state.page = nextPage;
        render();
      }
    });

    if (state.selectedId) renderDetail(state.selectedId);
  }

  function openForm(customer = null) {
    if (!formCard || !form) return;
    form.reset();
    form.elements.id.value = customer?.id || '';
    form.elements.companyId.value = customer?.companyId || companyFilter?.value || 'cmp-1';
    form.elements.type.value = customer?.type || 'Company';
    form.elements.name.value = customer?.name || '';
    form.elements.contactPerson.value = customer?.contactPerson || '';
    form.elements.email.value = customer?.email || '';
    form.elements.telephone.value = customer?.telephone || '';
    form.elements.mobile.value = customer?.mobile || '';
    form.elements.address.value = customer?.address || '';
    form.elements.emirate.value = customer?.emirate || 'Dubai';
    form.elements.country.value = customer?.country || 'United Arab Emirates';
    form.elements.tradeLicenceNumber.value = customer?.tradeLicenceNumber || '';
    form.elements.trn.value = customer?.trn || '';
    form.elements.paymentTerms.value = customer?.paymentTerms || 'Net 30';
    form.elements.creditLimit.value = customer?.creditLimit ?? 0;
    form.elements.notes.value = customer?.notes || '';
    formCard.hidden = false;
    form.elements.name.focus();
  }

  document.getElementById('customers-table')?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;

    if (action === 'view') {
      state.selectedId = id;
      renderDetail(id);
    } else if (action === 'edit') {
      const existing = getCustomerById(id);
      if (existing) openForm(existing);
    } else if (action === 'toggle-status') {
      const existing = getCustomerById(id);
      if (!existing) return;
      const nextStatus = existing.status === 'Active' ? 'Archived' : 'Active';
      setCustomerStatus(id, nextStatus);
      toast.show(`Customer ${id} marked as ${nextStatus}.`);
      render();
    }
  });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    if (!name) {
      toast.show('Customer or company name is required.');
      return;
    }
    const existing = fd.get('id') ? getCustomerById(String(fd.get('id'))) : null;
    const saved = saveCustomer({
      id: existing?.id || '',
      companyId: String(fd.get('companyId') || 'cmp-1'),
      type: String(fd.get('type') || 'Company'),
      name,
      contactPerson: String(fd.get('contactPerson') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      telephone: String(fd.get('telephone') || '').trim(),
      mobile: String(fd.get('mobile') || '').trim(),
      address: String(fd.get('address') || '').trim(),
      emirate: String(fd.get('emirate') || 'Dubai'),
      country: String(fd.get('country') || 'United Arab Emirates').trim(),
      tradeLicenceNumber: String(fd.get('tradeLicenceNumber') || '').trim(),
      trn: String(fd.get('trn') || '').trim(),
      paymentTerms: String(fd.get('paymentTerms') || 'Net 30').trim(),
      creditLimit: Number(fd.get('creditLimit') || 0),
      notes: String(fd.get('notes') || '').trim(),
      status: existing?.status || 'Active',
      outstandingBalance: existing?.outstandingBalance ?? 0,
      projects: existing?.projects || [],
      quotations: existing?.quotations || [],
      invoices: existing?.invoices || [],
      payments: existing?.payments || []
    });
    state.selectedId = saved.id;
    formCard.hidden = true;
    toast.show(`Saved customer ${saved.id} in session memory.`);
    render();
  });

  addBtn?.addEventListener('click', () => openForm(null));
  cancelFormBtn?.addEventListener('click', () => {
    if (formCard) formCard.hidden = true;
  });

  exportBtn?.addEventListener('click', () => {
    const rows = getFilteredCustomers().map((c) => [
      c.id,
      c.companyId,
      c.type,
      c.name,
      c.contactPerson,
      c.email,
      c.emirate,
      c.trn,
      c.paymentTerms,
      c.creditLimit,
      c.outstandingBalance,
      c.status,
      c.createdDate
    ]);
    downloadCsv(
      'skygatex-customers-demo.csv',
      [
        'Customer ID',
        'Company ID',
        'Type',
        'Name',
        'Contact Person',
        'Email',
        'Emirate',
        'TRN',
        'Payment Terms',
        'Credit Limit (AED)',
        'Outstanding Balance (AED)',
        'Status',
        'Created Date'
      ],
      rows
    );
    toast.show('Exported demonstration CSV (UTF-8, formula-safe).');
  });

  [companyFilter, searchInput, typeFilter, statusFilter].forEach((el) => {
    el?.addEventListener('input', () => {
      state.page = 1;
      render();
    });
    el?.addEventListener('change', () => {
      state.page = 1;
      render();
    });
  });

  render();
}

initCustomersModule();