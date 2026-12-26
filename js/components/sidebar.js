const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', href: 'dashboard.html' },
  { id: 'company', label: 'Companies', href: 'company.html' },
  { id: 'customers', label: 'Customers', href: 'customers.html' },
  { id: 'projects', label: 'Projects', href: 'projects.html' },
  { id: 'quotations', label: 'Quotations', href: 'quotations.html' },
  { id: 'invoices', label: 'Invoices', href: 'invoices.html' },
  { id: 'expenses', label: 'Expenses', href: 'expenses.html' },
  { id: 'payments', label: 'Payments', href: 'payments.html' },
  { id: 'reports', label: 'VAT & Reports', href: 'reports.html' },
  { id: 'team-access', label: 'Team Access', href: 'team-access.html' },
  { id: 'settings', label: 'Settings', href: 'settings.html' }
];

export function renderSidebar(container, { activeId = 'dashboard' } = {}) {
  if (!container) return;

  const linksHtml = NAV_ITEMS.map((item) => {
    const isActive = item.id === activeId;
    return `
      <a
        href="${item.href}"
        class="nav-link ${isActive ? 'is-active' : ''}"
        ${isActive ? 'aria-current="page"' : ''}
      >
        <span>${item.label}</span>
      </a>
    `;
  }).join('');

  container.innerHTML = `
    <div class="sidebar-brand">
      <strong>Sky GateX</strong>
      <span class="badge badge-info">Demo Workspace</span>
    </div>
    <nav class="sidebar-nav" aria-label="Primary workspace navigation">
      ${linksHtml}
    </nav>
    <div class="sidebar-footer">
      <a href="../index.html" class="nav-link">Landing Page</a>
    </div>
  `;
}