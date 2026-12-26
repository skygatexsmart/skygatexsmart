import { renderSidebar } from '../components/sidebar.js';
import { renderNavbar } from '../components/navbar.js';
import { createToastManager } from '../components/toast.js';
import { renderTable } from '../components/table.js';
import { listCompanies } from '../services/company-service.js';
import { listCustomers } from '../services/customer-service.js';
import {
  listProjects,
  getProjectById,
  saveProject,
  setProjectArchived
} from '../services/project-service.js';
import { formatCurrency } from '../utils/currency.js';
import {
  calculateTotalProjectValue,
  calculateEstimatedProfit,
  calculateMarginPercent,
  calculateRealizedGrossProfit,
  calculateCostVariance,
  calculateOutstandingReceivables
} from '../utils/calculations.js';

const STATUSES = ['Draft', 'Planned', 'Active', 'On Hold', 'Completed', 'Cancelled'];
const DETAIL_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'financials', label: 'Financial Summary' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'payments', label: 'Payments' },
  { id: 'quotations', label: 'Quotations' },
  { id: 'invoices', label: 'Invoices' },
  { id: 'notes', label: 'Notes' },
  { id: 'activity', label: 'Activity History' }
];

function getDeadlineWarning(project) {
  if (project.status === 'Completed' || project.status === 'Cancelled' || !project.plannedCompletionDate) {
    return { text: '—', badgeClass: 'badge-info' };
  }
  const today = new Date();
  const target = new Date(`${project.plannedCompletionDate}T00:00:00`);
  const diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { text: `Overdue (${Math.abs(diffDays)}d)`, badgeClass: 'badge-danger' };
  if (diffDays <= 21) return { text: `Due in ${diffDays}d`, badgeClass: 'badge-warning' };
  return { text: 'On Track', badgeClass: 'badge-success' };
}

function initProjectsModule() {
  const sidebarEl = document.getElementById('sidebar');
  const backdropEl = document.getElementById('sidebar-backdrop');
  renderSidebar(sidebarEl, { activeId: 'projects' });

  function toggleSidebar() {
    sidebarEl?.classList.toggle('is-open');
    backdropEl?.classList.toggle('is-open');
  }
  backdropEl?.addEventListener('click', toggleSidebar);

  renderNavbar(document.getElementById('navbar'), {
    title: 'Project Management',
    breadcrumbs: ['Workspace', 'Projects'],
    onToggleSidebar: toggleSidebar
  });

  const toast = createToastManager(document.getElementById('toast-region'));

  const companies = listCompanies();
  const customers = listCustomers();
  const customerMap = new Map(customers.map((c) => [c.id, c.name]));

  const companyFilter = document.getElementById('company-filter');
  const statusFilter = document.getElementById('status-filter');
  const searchInput = document.getElementById('project-search');
  const includeArchivedInput = document.getElementById('include-archived');
  const viewListBtn = document.getElementById('view-list-btn');
  const viewKanbanBtn = document.getElementById('view-kanban-btn');
  const addBtn = document.getElementById('add-project-btn');
  const formCard = document.getElementById('project-form-card');
  const form = document.getElementById('project-form');
  const cancelBtn = document.getElementById('cancel-project-btn');

  if (companyFilter) {
    companyFilter.innerHTML =
      '<option value="">All Companies (Demo)</option>' +
      companies.map((c) => `<option value="${c.id}">${c.legalName}</option>`).join('');
  }

  const formCompanySelect = form?.elements.companyId;
  const formCustomerSelect = form?.elements.customerId;
  if (formCompanySelect) {
    formCompanySelect.innerHTML = companies
      .map((c) => `<option value="${c.id}">${c.legalName}</option>`)
      .join('');
  }
  if (formCustomerSelect) {
    formCustomerSelect.innerHTML = customers
      .map((c) => `<option value="${c.id}">${c.name}</option>`)
      .join('');
  }

  let state = {
    view: 'list',
    sortKey: 'name',
    sortDir: 'asc',
    selectedId: listProjects()[0]?.id || '',
    activeTab: 'overview'
  };

  function getFilteredProjects() {
    const companyId = companyFilter?.value || '';
    const status = statusFilter?.value || '';
    const q = String(searchInput?.value || '').trim().toLowerCase();
    const includeArchived = Boolean(includeArchivedInput?.checked);

    const rows = listProjects({ companyId, includeArchived }).filter((p) => {
      if (status && p.status !== status) return false;
      if (q) {
        const custName = customerMap.get(p.customerId) || '';
        const hay = `${p.id} ${p.code} ${p.name} ${custName} ${p.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    rows.sort((a, b) => {
      const av = a[state.sortKey];
      const bv = b[state.sortKey];
      const cmp =
        typeof av === 'number' && typeof bv === 'number'
          ? av - bv
          : String(av ?? '').localeCompare(String(bv ?? ''));
      return state.sortDir === 'asc' ? cmp : -cmp;
    });

    return rows;
  }

  function renderListView(rows) {
    const listWrap = document.getElementById('projects-list-view');
    const kanbanWrap = document.getElementById('projects-kanban-view');
    if (listWrap) listWrap.hidden = false;
    if (kanbanWrap) kanbanWrap.hidden = true;

    renderTable(document.getElementById('projects-table'), {
      columns: [
        { key: 'code', label: 'Code', sortable: true },
        { key: 'name', label: 'Project', sortable: true },
        {
          key: 'customerId',
          label: 'Customer',
          render: (id) => customerMap.get(id) || id
        },
        { key: 'status', label: 'Status', sortable: true },
        {
          key: 'progress',
          label: 'Progress',
          sortable: true,
          render: (v) => `${Number(v || 0)}%`
        },
        {
          key: 'deadline',
          label: 'Deadline',
          render: (_, row) => {
            const w = getDeadlineWarning(row);
            return `<span class="badge ${w.badgeClass}">${w.text}</span>`;
          }
        },
        {
          key: 'contractValue',
          label: 'Contract (AED)',
          sortable: true,
          render: (v) => formatCurrency(v)
        },
        {
          key: 'actions',
          label: 'Actions',
          render: (_, row) => `
            <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" data-action="inspect" data-id="${row.id}">Open</button>
              <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${row.id}">Edit</button>
              <button type="button" class="btn btn-outline btn-sm" data-action="archive" data-id="${row.id}">${row.archived ? 'Restore' : 'Archive'}</button>
            </div>
          `
        }
      ],
      rows,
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
      emptyMessage: 'No projects match your filters'
    });
  }

  function renderKanbanView(rows) {
    const listWrap = document.getElementById('projects-list-view');
    const kanbanWrap = document.getElementById('projects-kanban-view');
    if (listWrap) listWrap.hidden = true;
    if (kanbanWrap) {
      kanbanWrap.hidden = false;
      kanbanWrap.innerHTML = STATUSES.map((st) => {
        const items = rows.filter((r) => r.status === st);
        return `
          <div class="card" style="background:var(--color-surface-subtle);padding:0.9rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.65rem;">
              <strong style="font-size:0.9rem;">${st}</strong>
              <span class="badge badge-info">${items.length}</span>
            </div>
            <div class="stack-sm">
              ${
                items.length
                  ? items
                      .map((p) => {
                        const totalVal = calculateTotalProjectValue(p.contractValue, p.approvedVariations);
                        return `
                          <article class="card" style="padding:0.75rem;">
                            <div style="font-size:0.75rem;color:var(--color-text-muted);">${p.code}</div>
                            <strong style="display:block;margin:0.15rem 0;">${p.name}</strong>
                            <div style="font-size:0.8rem;">Total Value: ${formatCurrency(totalVal)} • ${p.progress}%</div>
                            <div style="margin-top:0.5rem;display:flex;gap:0.35rem;">
                              <button type="button" class="btn btn-outline btn-sm" data-action="inspect" data-id="${p.id}">Open</button>
                              <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${p.id}">Edit</button>
                            </div>
                          </article>
                        `;
                      })
                      .join('')
                  : '<div class="text-muted" style="font-size:0.8rem;">No projects</div>'
              }
            </div>
          </div>
        `;
      }).join('');
    }
  }

  function renderDetailWorkspace() {
    const detailSection = document.getElementById('project-detail-section');
    const project = getProjectById(state.selectedId);
    if (!detailSection || !project) {
      if (detailSection) detailSection.hidden = true;
      return;
    }
    detailSection.hidden = false;

    const totalProjectValue = calculateTotalProjectValue(project.contractValue, project.approvedVariations);
    const estimatedProfit = calculateEstimatedProfit(totalProjectValue, project.estimatedCost);
    const estimatedMargin = calculateMarginPercent(estimatedProfit, totalProjectValue);
    const realizedGrossProfit = calculateRealizedGrossProfit(project.recognizedRevenue, project.actualDirectCost);
    const costVariance = calculateCostVariance(project.actualDirectCost, project.estimatedCost);
    const outstandingReceivables = calculateOutstandingReceivables(project.invoicedAmount, project.collectedAmount);

    const tabsEl = document.getElementById('project-detail-tabs');
    if (tabsEl) {
      tabsEl.innerHTML = DETAIL_TABS.map(
        (t) => `<button type="button" class="btn btn-sm ${state.activeTab === t.id ? 'btn-gold' : 'btn-outline'}" data-tab="${t.id}" aria-selected="${state.activeTab === t.id}">${t.label}</button>`
      ).join('');
    }

    const bodyEl = document.getElementById('project-detail-body');
    if (!bodyEl) return;

    if (state.activeTab === 'overview') {
      const w = getDeadlineWarning(project);
      bodyEl.innerHTML = `
        <div class="dashboard-grid-2">
          <div>
            <h3 style="margin:0 0 0.4rem;">${project.name} (${project.code})</h3>
            <p class="text-muted" style="margin:0 0 0.5rem;">${project.description || 'No description provided.'}</p>
            <div style="font-size:0.875rem;">Customer: <strong>${customerMap.get(project.customerId) || project.customerId}</strong></div>
            <div style="font-size:0.875rem;">Location: ${project.location || '—'} • Manager: ${project.projectManager || '—'}</div>
            <div style="font-size:0.875rem;">Dates: ${project.startDate || '—'} → ${project.plannedCompletionDate || '—'} <span class="badge ${w.badgeClass}">${w.text}</span></div>
          </div>
          <div class="card" style="background:var(--color-surface-subtle);">
            <strong>Progress: ${project.progress}%</strong>
            <div class="bar-track" style="margin-top:0.5rem;">
              <div class="bar-fill-revenue" style="width:${Math.min(100, Math.max(0, project.progress))}%;"></div>
            </div>
            <p class="text-muted" style="font-size:0.8rem;margin:0.65rem 0 0;">
              Distinctions: Contract value is not recognized revenue; invoiced amount is not collected cash; estimated profit is not realized gross profit.
            </p>
          </div>
        </div>
      `;
    } else if (state.activeTab === 'financials') {
      const metrics = [
        ['Original Contract Value', formatCurrency(project.contractValue)],
        ['Approved Variations', formatCurrency(project.approvedVariations)],
        ['Total Project Value', formatCurrency(totalProjectValue)],
        ['Estimated Project Cost', formatCurrency(project.estimatedCost)],
        ['Actual Direct Cost', formatCurrency(project.actualDirectCost)],
        ['Invoiced Amount', formatCurrency(project.invoicedAmount)],
        ['Collected Amount', formatCurrency(project.collectedAmount)],
        ['Outstanding Receivables', formatCurrency(outstandingReceivables)],
        ['Estimated Profit', formatCurrency(estimatedProfit)],
        ['Recognized Revenue', formatCurrency(project.recognizedRevenue)],
        ['Realized Gross Profit', formatCurrency(realizedGrossProfit)],
        ['Est. Margin (%)', `${estimatedMargin.toFixed(1)}%`],
        ['Cost Variance (Actual - Est.)', formatCurrency(costVariance)]
      ];
      bodyEl.innerHTML = `<div class="kpi-grid">${metrics
        .map(
          ([label, value]) => `<div class="kpi-card"><span class="text-muted" style="font-size:0.75rem;">${label}</span><strong style="font-size:1rem;">${value}</strong></div>`
        )
        .join('')}</div>`;
    } else if (state.activeTab === 'expenses') {
      bodyEl.innerHTML = project.expenses?.length
        ? `<ul>${project.expenses.map((e) => `<li>${e.id} — ${e.item}: ${formatCurrency(e.amount)} (${e.status})</li>`).join('')}</ul>`
        : '<p class="text-muted">No project expenses recorded in demo.</p>';
    } else if (state.activeTab === 'payments') {
      bodyEl.innerHTML = project.payments?.length
        ? `<ul>${project.payments.map((p) => `<li>${p.id} (${p.date}): ${formatCurrency(p.amount)} via ${p.method}</li>`).join('')}</ul>`
        : '<p class="text-muted">No incoming payments recorded in demo.</p>';
    } else if (state.activeTab === 'quotations') {
      bodyEl.innerHTML = project.quotations?.length
        ? `<ul>${project.quotations.map((q) => `<li>${q}</li>`).join('')}</ul>`
        : '<p class="text-muted">No linked quotations in demo.</p>';
    } else if (state.activeTab === 'invoices') {
      bodyEl.innerHTML = project.invoices?.length
        ? `<ul>${project.invoices.map((i) => `<li>${i}</li>`).join('')}</ul>`
        : '<p class="text-muted">No linked invoices in demo.</p>';
    } else if (state.activeTab === 'notes') {
      bodyEl.innerHTML = `<p>${project.notes || 'No notes recorded.'}</p>`;
    } else if (state.activeTab === 'activity') {
      bodyEl.innerHTML = project.activity?.length
        ? `<ul>${project.activity.map((a) => `<li>${a}</li>`).join('')}</ul>`
        : '<p class="text-muted">No activity recorded.</p>';
    }
  }

  function render() {
    const rows = getFilteredProjects();
    if (state.view === 'kanban') renderKanbanView(rows);
    else renderListView(rows);

    if (!rows.some((r) => r.id === state.selectedId)) {
      state.selectedId = rows[0]?.id || '';
    }
    renderDetailWorkspace();
  }

  function openForm(project = null) {
    if (!form || !formCard) return;
    form.reset();
    form.elements.id.value = project?.id || '';
    form.elements.name.value = project?.name || '';
    form.elements.code.value = project?.code || '';
    form.elements.companyId.value = project?.companyId || companyFilter?.value || 'cmp-1';
    form.elements.customerId.value = project?.customerId || customers[0]?.id || 'CUS-001';
    form.elements.category.value = project?.category || 'Construction & Contracting';
    form.elements.location.value = project?.location || '';
    form.elements.description.value = project?.description || '';
    form.elements.startDate.value = project?.startDate || '';
    form.elements.plannedCompletionDate.value = project?.plannedCompletionDate || '';
    form.elements.actualCompletionDate.value = project?.actualCompletionDate || '';
    form.elements.contractValue.value = project?.contractValue ?? 0;
    form.elements.approvedVariations.value = project?.approvedVariations ?? 0;
    form.elements.estimatedCost.value = project?.estimatedCost ?? 0;
    form.elements.actualDirectCost.value = project?.actualDirectCost ?? 0;
    form.elements.recognizedRevenue.value = project?.recognizedRevenue ?? 0;
    form.elements.invoicedAmount.value = project?.invoicedAmount ?? 0;
    form.elements.collectedAmount.value = project?.collectedAmount ?? 0;
    form.elements.projectManager.value = project?.projectManager || '';
    form.elements.priority.value = project?.priority || 'Medium';
    form.elements.status.value = project?.status || 'Draft';
    form.elements.progress.value = project?.progress ?? 0;
    form.elements.notes.value = project?.notes || '';
    formCard.hidden = false;
    form.elements.name.focus();
  }

  document.addEventListener('click', (event) => {
    const actionBtn = event.target.closest('button[data-action]');
    if (actionBtn) {
      const id = actionBtn.dataset.id;
      const action = actionBtn.dataset.action;
      if (action === 'inspect') {
        state.selectedId = id;
        state.activeTab = 'overview';
        renderDetailWorkspace();
      } else if (action === 'edit') {
        const existing = getProjectById(id);
        if (existing) openForm(existing);
      } else if (action === 'archive') {
        const existing = getProjectById(id);
        if (!existing) return;
        setProjectArchived(id, !existing.archived);
        toast.show(`${existing.archived ? 'Restored' : 'Archived'} project ${id}.`);
        render();
      }
      return;
    }

    const tabBtn = event.target.closest('button[data-tab]');
    if (tabBtn) {
      state.activeTab = tabBtn.dataset.tab;
      renderDetailWorkspace();
    }
  });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    if (!name) {
      toast.show('Project name is required.');
      return;
    }
    const existing = fd.get('id') ? getProjectById(String(fd.get('id'))) : null;
    const saved = saveProject({
      id: existing?.id || '',
      name,
      code: String(fd.get('code') || '').trim() || 'PRJ-NEW',
      companyId: String(fd.get('companyId') || 'cmp-1'),
      customerId: String(fd.get('customerId') || 'CUS-001'),
      category: String(fd.get('category') || 'Construction & Contracting'),
      location: String(fd.get('location') || '').trim(),
      description: String(fd.get('description') || '').trim(),
      startDate: String(fd.get('startDate') || ''),
      plannedCompletionDate: String(fd.get('plannedCompletionDate') || ''),
      actualCompletionDate: String(fd.get('actualCompletionDate') || ''),
      contractValue: Number(fd.get('contractValue') || 0),
      approvedVariations: Number(fd.get('approvedVariations') || 0),
      estimatedCost: Number(fd.get('estimatedCost') || 0),
      actualDirectCost: Number(fd.get('actualDirectCost') || 0),
      recognizedRevenue: Number(fd.get('recognizedRevenue') || 0),
      invoicedAmount: Number(fd.get('invoicedAmount') || 0),
      collectedAmount: Number(fd.get('collectedAmount') || 0),
      projectManager: String(fd.get('projectManager') || '').trim(),
      priority: String(fd.get('priority') || 'Medium'),
      status: String(fd.get('status') || 'Draft'),
      progress: Math.min(100, Math.max(0, Number(fd.get('progress') || 0))),
      notes: String(fd.get('notes') || '').trim(),
      archived: existing?.archived || false
    });
    state.selectedId = saved.id;
    formCard.hidden = true;
    toast.show(`Saved project ${saved.id} in session memory.`);
    render();
  });

  addBtn?.addEventListener('click', () => openForm(null));
  cancelBtn?.addEventListener('click', () => {
    if (formCard) formCard.hidden = true;
  });

  viewListBtn?.addEventListener('click', () => {
    state.view = 'list';
    viewListBtn.setAttribute('aria-pressed', 'true');
    viewKanbanBtn?.setAttribute('aria-pressed', 'false');
    render();
  });

  viewKanbanBtn?.addEventListener('click', () => {
    state.view = 'kanban';
    viewKanbanBtn.setAttribute('aria-pressed', 'true');
    viewListBtn?.setAttribute('aria-pressed', 'false');
    render();
  });

  [companyFilter, statusFilter, searchInput, includeArchivedInput].forEach((el) => {
    el?.addEventListener('input', render);
    el?.addEventListener('change', render);
  });

  render();
}

initProjectsModule();