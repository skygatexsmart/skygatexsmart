import { renderSidebar } from '../components/sidebar.js';
import { renderNavbar } from '../components/navbar.js';
import { createToastManager } from '../components/toast.js';
import { renderTable } from '../components/table.js';
import { listCompanies } from '../services/company-service.js';
import { buildAccountingReport } from '../services/report-service.js';
import { formatCurrency } from '../utils/currency.js';
import { exportRowsToCsv } from '../utils/export.js';

const REPORT_TABS = [
  { id: 'vat', label: 'UAE VAT Summary' },
  { id: 'pnl', label: 'Profit & Loss' },
  { id: 'cashflow', label: 'Cash Flow' },
  { id: 'aging', label: 'AR / AP Aging' },
  { id: 'projects', label: 'Project Profitability' }
];

function initReportsModule() {
  const sidebarEl = document.getElementById('sidebar');
  const backdropEl = document.getElementById('sidebar-backdrop');
  renderSidebar(sidebarEl, { activeId: 'reports' });

  function toggleSidebar() {
    sidebarEl?.classList.toggle('is-open');
    backdropEl?.classList.toggle('is-open');
  }
  backdropEl?.addEventListener('click', toggleSidebar);

  renderNavbar(document.getElementById('navbar'), {
    title: 'UAE VAT & Accounting Reports',
    breadcrumbs: ['Workspace', 'Reports'],
    onToggleSidebar: toggleSidebar
  });

  const toast = createToastManager(document.getElementById('toast-region'));

  const companies = listCompanies();
  const companyFilter = document.getElementById('company-filter');
  const periodFilter = document.getElementById('period-filter');
  const tabsEl = document.getElementById('report-tabs');
  const kpiEl = document.getElementById('report-kpis');
  const tableEl = document.getElementById('report-table');
  const exportBtn = document.getElementById('export-report-csv-btn');
  const printBtn = document.getElementById('print-report-btn');

  if (companyFilter) {
    companyFilter.innerHTML =
      '<option value="">All Companies (Demo)</option>' +
      companies.map((c) => `<option value="${c.id}">${c.legalName}</option>`).join('');
  }

  let activeTab = 'vat';
  let currentExportRows = [];

  function renderTabs() {
    if (!tabsEl) return;
    tabsEl.innerHTML = REPORT_TABS.map(
      (t) =>
        `<button type="button" class="btn btn-sm ${activeTab === t.id ? 'btn-gold' : 'btn-outline'}" data-report-tab="${t.id}" aria-selected="${activeTab === t.id}">${t.label}</button>`
    ).join('');
  }

  function render() {
    renderTabs();
    const report = buildAccountingReport({
      companyId: companyFilter?.value || '',
      period: periodFilter?.value || ''
    });

    if (activeTab === 'vat') {
      kpiEl.innerHTML = [
        ['Taxable Sales (Demo)', formatCurrency(report.vat.taxableSales)],
        ['Output VAT', formatCurrency(report.vat.outputVat)],
        ['Input VAT (For Review)', formatCurrency(report.vat.inputVatForReview)],
        ['Preliminary Net VAT', formatCurrency(report.vat.preliminaryNetVat)]
      ]
        .map(([l, v]) => `<div class="kpi-card"><span class="text-muted" style="font-size:0.78rem;">${l}</span><strong class="kpi-value">${v}</strong></div>`)
        .join('');

      currentExportRows = [
        { line: 'Taxable Sales', amount: report.vat.taxableSales },
        { line: 'Output VAT', amount: report.vat.outputVat },
        { line: 'Input VAT Recorded', amount: report.vat.inputVatRecorded },
        { line: 'Input VAT Marked For Review', amount: report.vat.inputVatForReview },
        { line: 'Input VAT Excluded / Non-recoverable', amount: report.vat.inputVatExcluded },
        { line: 'Preliminary Net VAT Payable / (Refundable)', amount: report.vat.preliminaryNetVat }
      ];

      renderTable(tableEl, {
        columns: [
          { key: 'line', label: 'VAT Return Line (Preliminary)' },
          { key: 'amount', label: 'Amount (AED)', render: (v) => formatCurrency(v) }
        ],
        rows: currentExportRows
      });
    } else if (activeTab === 'pnl') {
      kpiEl.innerHTML = [
        ['Revenue (Excl. VAT)', formatCurrency(report.pnl.revenue)],
        ['Direct Costs (Excl. VAT)', formatCurrency(report.pnl.directCosts)],
        ['Net Profit (Demo)', formatCurrency(report.pnl.netProfit)],
        ['Net Margin (%)', `${report.pnl.netMargin.toFixed(1)}%`]
      ]
        .map(([l, v]) => `<div class="kpi-card"><span class="text-muted" style="font-size:0.78rem;">${l}</span><strong class="kpi-value">${v}</strong></div>`)
        .join('');

      currentExportRows = [
        { line: 'Revenue', amount: report.pnl.revenue },
        { line: 'Direct Costs & Expenses', amount: report.pnl.directCosts },
        { line: 'Net Profit', amount: report.pnl.netProfit }
      ];

      renderTable(tableEl, {
        columns: [
          { key: 'line', label: 'P&L Line' },
          { key: 'amount', label: 'Amount (AED)', render: (v) => formatCurrency(v) }
        ],
        rows: currentExportRows
      });
    } else if (activeTab === 'cashflow') {
      kpiEl.innerHTML = [
        ['Incoming Cash', formatCurrency(report.cashFlow.incoming)],
        ['Outgoing Cash', formatCurrency(report.cashFlow.outgoing)],
        ['Net Cash Movement', formatCurrency(report.cashFlow.netCashMovement)]
      ]
        .map(([l, v]) => `<div class="kpi-card"><span class="text-muted" style="font-size:0.78rem;">${l}</span><strong class="kpi-value">${v}</strong></div>`)
        .join('');

      currentExportRows = [
        { line: 'Incoming Cash', amount: report.cashFlow.incoming },
        { line: 'Outgoing Cash', amount: report.cashFlow.outgoing },
        { line: 'Net Cash Movement', amount: report.cashFlow.netCashMovement }
      ];

      renderTable(tableEl, {
        columns: [
          { key: 'line', label: 'Cash Flow Metric' },
          { key: 'amount', label: 'Amount (AED)', render: (v) => formatCurrency(v) }
        ],
        rows: currentExportRows
      });
    } else if (activeTab === 'aging') {
      const totalAr = report.agingRows.filter((r) => r.side.startsWith('AR')).reduce((s, r) => s + r.amount, 0);
      const totalAp = report.agingRows.filter((r) => r.side.startsWith('AP')).reduce((s, r) => s + r.amount, 0);
      kpiEl.innerHTML = [
        ['Total AR (Receivables)', formatCurrency(totalAr)],
        ['Total AP (Payables)', formatCurrency(totalAp)],
        ['Open Items', String(report.agingRows.length)]
      ]
        .map(([l, v]) => `<div class="kpi-card"><span class="text-muted" style="font-size:0.78rem;">${l}</span><strong class="kpi-value">${v}</strong></div>`)
        .join('');

      currentExportRows = report.agingRows;
      renderTable(tableEl, {
        columns: [
          { key: 'side', label: 'Type' },
          { key: 'ref', label: 'Reference' },
          { key: 'dueDate', label: 'Due Date' },
          { key: 'bucket', label: 'Bucket' },
          { key: 'amount', label: 'Balance (AED)', render: (v) => formatCurrency(v) }
        ],
        rows: currentExportRows,
        emptyMessage: 'No open AR/AP balances for the selected filter'
      });
    } else if (activeTab === 'projects') {
      kpiEl.innerHTML = [
        ['Projects Analyzed', String(report.projectRows.length)],
        ['Total Contract Value', formatCurrency(report.projectRows.reduce((s, r) => s + r.totalValue, 0))],
        ['Realized Gross Profit', formatCurrency(report.projectRows.reduce((s, r) => s + r.realizedGrossProfit, 0))]
      ]
        .map(([l, v]) => `<div class="kpi-card"><span class="text-muted" style="font-size:0.78rem;">${l}</span><strong class="kpi-value">${v}</strong></div>`)
        .join('');

      currentExportRows = report.projectRows;
      renderTable(tableEl, {
        columns: [
          { key: 'code', label: 'Code' },
          { key: 'name', label: 'Project' },
          { key: 'status', label: 'Status' },
          { key: 'totalValue', label: 'Total Value', render: (v) => formatCurrency(v) },
          { key: 'estProfit', label: 'Est. Profit', render: (v) => formatCurrency(v) },
          { key: 'realizedGrossProfit', label: 'Realized Gross Profit', render: (v) => formatCurrency(v) },
          { key: 'costVariance', label: 'Cost Variance', render: (v) => formatCurrency(v) }
        ],
        rows: currentExportRows
      });
    }
  }

  tabsEl?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-report-tab]');
    if (!btn) return;
    activeTab = btn.dataset.reportTab;
    render();
  });

  exportBtn?.addEventListener('click', () => {
    exportRowsToCsv(`sky-gatex-${activeTab}-report.csv`, currentExportRows);
    toast.show(`Exported ${activeTab.toUpperCase()} report CSV.`);
  });

  printBtn?.addEventListener('click', () => window.print());

  [companyFilter, periodFilter].forEach((el) => el?.addEventListener('change', render));

  render();
}

initReportsModule();