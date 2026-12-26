import { renderSidebar } from '../components/sidebar.js';
import { renderNavbar } from '../components/navbar.js';
import { createModalController } from '../components/modal.js';
import { createToastManager } from '../components/toast.js';
import { renderTable } from '../components/table.js';
import { formatCurrency } from '../utils/currency.js';
import { calculateNetProfit, calculateMarginPercent, safeDivide } from '../utils/calculations.js';
import {
  DEMO_COMPANIES,
  DEMO_PERIOD_SNAPSHOTS,
  DEMO_PROJECT_PROFITABILITY,
  DEMO_INVOICES,
  DEMO_EXPENSES,
  DEMO_PAYMENTS,
  DEMO_DEADLINES
} from '../data/demo-data.js';

const QUICK_ACTIONS = [
  'Add customer',
  'Create project',
  'Create quotation',
  'Create invoice',
  'Add expense',
  'Record payment'
];

function initDashboard() {
  const sidebarEl = document.getElementById('sidebar');
  const backdropEl = document.getElementById('sidebar-backdrop');
  renderSidebar(sidebarEl, { activeId: 'dashboard' });

  function toggleSidebar() {
    sidebarEl?.classList.toggle('is-open');
    backdropEl?.classList.toggle('is-open');
  }
  backdropEl?.addEventListener('click', toggleSidebar);

  renderNavbar(document.getElementById('navbar'), {
    title: 'Main Dashboard',
    breadcrumbs: ['Workspace', 'Dashboard'],
    onToggleSidebar: toggleSidebar
  });

  const toast = createToastManager(document.getElementById('toast-region'));
  const modal = createModalController(document.getElementById('dashboard-modal'));

  const companySelect = document.getElementById('company-select');
  DEMO_COMPANIES.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.name;
    companySelect?.appendChild(opt);
  });

  const searchInput = document.getElementById('dashboard-search');
  const periodSelect = document.getElementById('period-select');
  const customRangeNote = document.getElementById('custom-range-note');

  let activePeriod = 'this_month';

  function renderKpis(snapshot) {
    const netProfit = calculateNetProfit(snapshot.revenue, snapshot.expenses);
    const margin = calculateMarginPercent(netProfit, snapshot.revenue);

    const kpis = [
      { label: 'Total Revenue (Demo)', value: formatCurrency(snapshot.revenue) },
      { label: 'Total Expenses (Demo)', value: formatCurrency(snapshot.expenses) },
      { label: `Net Profit (${margin.toFixed(1)}%)`, value: formatCurrency(netProfit) },
      { label: 'Outstanding Receivables', value: formatCurrency(snapshot.outstandingReceivables) },
      { label: 'Active Projects', value: String(snapshot.activeProjects) },
      { label: 'Overdue Invoices', value: String(snapshot.overdueInvoices) }
    ];

    const grid = document.getElementById('kpi-grid');
    if (!grid) return;
    grid.innerHTML = kpis
      .map(
        (k) => `<div class="kpi-card"><span class="text-muted" style="font-size:0.8rem;">${k.label}</span><span class="kpi-value">${k.value}</span></div>`
      )
      .join('');

    const maxVal = Math.max(snapshot.revenue, snapshot.expenses, 1);
    const revBar = document.getElementById('rev-bar');
    const expBar = document.getElementById('exp-bar');
    const revLabel = document.getElementById('rev-label');
    const expLabel = document.getElementById('exp-label');

    if (revBar) revBar.style.width = `${(safeDivide(snapshot.revenue, maxVal) * 100).toFixed(1)}%`;
    if (expBar) expBar.style.width = `${(safeDivide(snapshot.expenses, maxVal) * 100).toFixed(1)}%`;
    if (revLabel) revLabel.textContent = formatCurrency(snapshot.revenue);
    if (expLabel) expLabel.textContent = formatCurrency(snapshot.expenses);
  }

  function renderActivity(filterQuery = '') {
    const q = filterQuery.trim().toLowerCase();

    const profRows = DEMO_PROJECT_PROFITABILITY
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q))
      .map((p) => {
        const estProfit = p.contractValue - p.directCost;
        const margin = calculateMarginPercent(estProfit, p.contractValue);
        return {
          code: p.code,
          name: p.name,
          profit: formatCurrency(estProfit),
          margin: `${margin.toFixed(1)}%`,
          status: p.status
        };
      });

    renderTable(document.getElementById('profitability-table'), {
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Project' },
        { key: 'profit', label: 'Est. Profit' },
        { key: 'margin', label: 'Margin' },
        { key: 'status', label: 'Status' }
      ],
      rows: profRows,
      emptyMessage: 'No matching projects'
    });

    renderTable(document.getElementById('invoices-table'), {
      columns: [
        { key: 'id', label: 'Invoice' },
        { key: 'customer', label: 'Customer' },
        { key: 'amount', label: 'Amount', render: (v) => formatCurrency(v) },
        { key: 'status', label: 'Status' }
      ],
      rows: DEMO_INVOICES.filter((i) => !q || i.customer.toLowerCase().includes(q) || i.id.toLowerCase().includes(q))
    });

    renderTable(document.getElementById('expenses-table'), {
      columns: [
        { key: 'id', label: 'Expense' },
        { key: 'category', label: 'Category' },
        { key: 'amount', label: 'Amount', render: (v) => formatCurrency(v) },
        { key: 'status', label: 'Status' }
      ],
      rows: DEMO_EXPENSES.filter((e) => !q || e.category.toLowerCase().includes(q) || e.id.toLowerCase().includes(q))
    });

    renderTable(document.getElementById('payments-table'), {
      columns: [
        { key: 'id', label: 'Payment' },
        { key: 'party', label: 'Party' },
        { key: 'type', label: 'Type' },
        { key: 'amount', label: 'Amount', render: (v) => formatCurrency(v) }
      ],
      rows: DEMO_PAYMENTS.filter((p) => !q || p.party.toLowerCase().includes(q) || p.id.toLowerCase().includes(q))
    });

    renderTable(document.getElementById('deadlines-table'), {
      columns: [
        { key: 'project', label: 'Project' },
        { key: 'milestone', label: 'Milestone' },
        { key: 'dueDate', label: 'Due Date' },
        { key: 'warning', label: 'Indicator' }
      ],
      rows: DEMO_DEADLINES
    });
  }

  function refresh() {
    const snap = DEMO_PERIOD_SNAPSHOTS[activePeriod] || DEMO_PERIOD_SNAPSHOTS.this_month;
    renderKpis(snap);
    renderActivity(searchInput?.value || '');
  }

  periodSelect?.addEventListener('change', () => {
    activePeriod = periodSelect.value;
    if (customRangeNote) {
      customRangeNote.hidden = activePeriod !== 'custom';
    }
    refresh();
  });

  searchInput?.addEventListener('input', () => renderActivity(searchInput.value));

  const quickBar = document.getElementById('quick-actions');
  QUICK_ACTIONS.forEach((label) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-outline btn-sm';
    btn.textContent = label;
    btn.addEventListener('click', () => {
      modal.open({
        title: `${label} (Upcoming Module)`,
        content: `This quick action previews the ${label.toLowerCase()} workflow. Data persistence arrives in Stages 06–11.`
      });
    });
    quickBar?.appendChild(btn);
  });

  document.getElementById('notifications-btn')?.addEventListener('click', () => {
    toast.show('2 overdue demonstration invoices need review.');
  });

  document.getElementById('lang-select')?.addEventListener('change', (e) => {
    toast.show(`Language preference selected: ${e.target.value.toUpperCase()} (full localization in Stage 16).`);
  });

  document.getElementById('logout-btn')?.addEventListener('click', () => {
    toast.show('Demonstration session ended locally. Redirecting to login...');
    window.setTimeout(() => {
      window.location.href = './login.html';
    }, 600);
  });

  refresh();
}

initDashboard();