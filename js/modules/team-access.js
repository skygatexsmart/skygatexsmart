import { renderSidebar } from '../components/sidebar.js';
import { renderNavbar } from '../components/navbar.js';
import { createToastManager } from '../components/toast.js';
import { renderTable } from '../components/table.js';
import { listCompanies } from '../services/company-service.js';
import {
  ROLES,
  PERMISSION_MATRIX,
  getSimulatedRole,
  setSimulatedRole,
  listMembers,
  inviteMember,
  updateMemberRole,
  listAuditLogs
} from '../services/team-access-service.js';

function initTeamAccessModule() {
  const sidebarEl = document.getElementById('sidebar');
  const backdropEl = document.getElementById('sidebar-backdrop');
  renderSidebar(sidebarEl, { activeId: 'team-access' });

  function toggleSidebar() {
    sidebarEl?.classList.toggle('is-open');
    backdropEl?.classList.toggle('is-open');
  }
  backdropEl?.addEventListener('click', toggleSidebar);

  renderNavbar(document.getElementById('navbar'), {
    title: 'Team Access & Audit Log',
    breadcrumbs: ['Workspace', 'Team Access'],
    onToggleSidebar: toggleSidebar
  });

  const toast = createToastManager(document.getElementById('toast-region'));

  const companies = listCompanies();
  const companyFilter = document.getElementById('company-filter');
  const simRoleSelect = document.getElementById('simulated-role-select');
  const inviteForm = document.getElementById('invite-member-form');
  const auditSearch = document.getElementById('audit-search');

  if (companyFilter) {
    companyFilter.innerHTML =
      '<option value="">All Companies (Demo)</option>' +
      companies.map((c) => `<option value="${c.id}">${c.legalName}</option>`).join('');
  }
  if (simRoleSelect) {
    simRoleSelect.innerHTML = ROLES.map((r) => `<option value="${r}">${r}</option>`).join('');
    simRoleSelect.value = getSimulatedRole();
  }
  if (inviteForm?.elements.companyId) {
    inviteForm.elements.companyId.innerHTML = companies.map((c) => `<option value="${c.id}">${c.legalName}</option>`).join('');
  }
  if (inviteForm?.elements.role) {
    inviteForm.elements.role.innerHTML = ROLES.map((r) => `<option value="${r}">${r}</option>`).join('');
    inviteForm.elements.role.value = 'Accountant';
  }

  function renderMatrix() {
    const activeRole = getSimulatedRole();
    const banner = document.getElementById('active-role-preview');
    if (banner) {
      banner.textContent = `Simulated Role View: ${activeRole} (UI preview only — not enforced)`;
    }

    renderTable(document.getElementById('permissions-matrix-table'), {
      columns: [
        { key: 'module', label: 'Module' },
        ...ROLES.map((r) => ({
          key: r,
          label: r === activeRole ? `${r} ★` : r,
          render: (val) => `<span class="badge ${val === 'Full' ? 'badge-success' : val === 'None' ? 'badge-danger' : 'badge-info'}">${val}</span>`
        }))
      ],
      rows: PERMISSION_MATRIX
    });
  }

  function renderMembers() {
    const companyId = companyFilter?.value || '';
    const rows = listMembers({ companyId });
    renderTable(document.getElementById('members-table'), {
      columns: [
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Role' },
        { key: 'status', label: 'Status' },
        {
          key: 'actions',
          label: 'Change Role Preview',
          render: (_, row) => `
            <select class="select" style="width:auto;min-height:32px;padding:0.2rem 0.5rem;" data-member-role="${row.id}">
              ${ROLES.map((r) => `<option value="${r}" ${row.role === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
          `
        }
      ],
      rows
    });
  }

  function renderAudit() {
    const q = String(auditSearch?.value || '').trim().toLowerCase();
    const rows = listAuditLogs().filter((entry) => {
      if (!q) return true;
      return `${entry.actor} ${entry.role} ${entry.module} ${entry.action}`.toLowerCase().includes(q);
    });
    renderTable(document.getElementById('audit-table'), {
      columns: [
        { key: 'timestamp', label: 'Timestamp' },
        { key: 'actor', label: 'Actor' },
        { key: 'role', label: 'Role' },
        { key: 'module', label: 'Module' },
        { key: 'action', label: 'Action' }
      ],
      rows,
      emptyMessage: 'No matching audit log entries'
    });
  }

  simRoleSelect?.addEventListener('change', () => {
    const next = setSimulatedRole(simRoleSelect.value);
    renderMatrix();
    renderAudit();
    toast.show(`Previewing UI permissions as ${next} (not enforced on backend).`);
  });

  inviteForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const fd = new FormData(inviteForm);
    const email = String(fd.get('email') || '').trim();
    if (!email || !email.includes('@')) {
      toast.show('Enter a valid email address for the invitation preview.');
      return;
    }
    inviteMember({
      name: String(fd.get('name') || '').trim(),
      email,
      companyId: String(fd.get('companyId') || 'cmp-1'),
      role: String(fd.get('role') || 'Viewer')
    });
    inviteForm.reset();
    renderMembers();
    renderAudit();
    toast.show(`Prepared invitation preview for ${email}.`);
  });

  document.getElementById('members-table')?.addEventListener('change', (event) => {
    const sel = event.target.closest('select[data-member-role]');
    if (!sel) return;
    const updated = updateMemberRole(sel.dataset.memberRole, sel.value);
    if (updated) {
      renderMembers();
      renderAudit();
      toast.show(`Updated ${updated.email} role preview to ${updated.role}.`);
    }
  });

  companyFilter?.addEventListener('change', renderMembers);
  auditSearch?.addEventListener('input', renderAudit);

  renderMatrix();
  renderMembers();
  renderAudit();
}

initTeamAccessModule();