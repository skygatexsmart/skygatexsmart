/**
 * In-memory demonstration RBAC & audit log store.
 * Permissions shown here are UI previews only — backend Supabase RLS and
 * server-side checks are NOT enforced until Stage 17.
 */
export const ROLES = ['Owner', 'Admin', 'Accountant', 'Project Manager', 'Viewer'];

export const PERMISSION_MATRIX = [
  { module: 'Companies & TRN', Owner: 'Full', Admin: 'Full', Accountant: 'Read', 'Project Manager': 'Read', Viewer: 'Read' },
  { module: 'Projects', Owner: 'Full', Admin: 'Full', Accountant: 'Read', 'Project Manager': 'Write', Viewer: 'Read' },
  { module: 'Quotations & Invoices', Owner: 'Full', Admin: 'Full', Accountant: 'Write', 'Project Manager': 'Read', Viewer: 'Read' },
  { module: 'Expenses & Payments', Owner: 'Full', Admin: 'Full', Accountant: 'Write', 'Project Manager': 'Submit', Viewer: 'Read' },
  { module: 'VAT & Accounting Reports', Owner: 'Full', Admin: 'Full', Accountant: 'Full', 'Project Manager': 'Read', Viewer: 'Read' },
  { module: 'Team Access & Billing', Owner: 'Full', Admin: 'Limited', Accountant: 'None', 'Project Manager': 'None', Viewer: 'None' }
];

const SEED_MEMBERS = [
  { id: 'USR-01', name: 'Demo Owner', email: 'owner@skygatex-demo.ae', companyId: 'cmp-1', role: 'Owner', status: 'Active' },
  { id: 'USR-02', name: 'Nadia Al Suwaidi', email: 'nadia@skygatex-demo.ae', companyId: 'cmp-1', role: 'Accountant', status: 'Active' },
  { id: 'USR-03', name: 'Omar Al Hashimi', email: 'omar@skygatex-demo.ae', companyId: 'cmp-1', role: 'Project Manager', status: 'Active' },
  { id: 'USR-04', name: 'External Auditor (Demo)', email: 'audit@skygatex-demo.ae', companyId: 'cmp-1', role: 'Viewer', status: 'Invited' }
];

const SEED_AUDIT_LOG = [
  { id: 'AUD-501', timestamp: '2026-12-20 10:15', actor: 'Demo Owner', role: 'Owner', module: 'Projects', action: 'Approved VO-02 on PRJ-101' },
  { id: 'AUD-502', timestamp: '2026-12-19 14:40', actor: 'Nadia Al Suwaidi', role: 'Accountant', module: 'Payments', action: 'Recorded bank transfer PAY-901' },
  { id: 'AUD-503', timestamp: '2026-12-18 09:05', actor: 'Omar Al Hashimi', role: 'Project Manager', module: 'Projects', action: 'Flagged cost overrun on PRJ-103' }
];

let membersState = structuredClone(SEED_MEMBERS);
let auditState = structuredClone(SEED_AUDIT_LOG);
let simulatedRole = 'Owner';

export function getSimulatedRole() {
  return simulatedRole;
}

export function setSimulatedRole(role) {
  if (ROLES.includes(role)) {
    simulatedRole = role;
    auditState.unshift({
      id: `AUD-${500 + auditState.length + 1}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      actor: 'Demo Session',
      role,
      module: 'Team Access',
      action: `Switched UI permission preview to ${role}`
    });
  }
  return simulatedRole;
}

export function listMembers({ companyId = '' } = {}) {
  return membersState
    .filter((m) => !companyId || m.companyId === companyId)
    .map((m) => ({ ...m }));
}

export function inviteMember({ name, email, companyId = 'cmp-1', role = 'Viewer' }) {
  const entry = {
    id: `USR-0${membersState.length + 1}`,
    name: name || email.split('@')[0],
    email,
    companyId,
    role,
    status: 'Invited (Preview)'
  };
  membersState.push(entry);
  auditState.unshift({
    id: `AUD-${500 + auditState.length + 1}`,
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
    actor: simulatedRole,
    role: simulatedRole,
    module: 'Team Access',
    action: `Prepared invitation for ${email} as ${role}`
  });
  return { ...entry };
}

export function updateMemberRole(id, role) {
  const idx = membersState.findIndex((m) => m.id === id);
  if (idx < 0) return null;
  membersState[idx] = { ...membersState[idx], role };
  auditState.unshift({
    id: `AUD-${500 + auditState.length + 1}`,
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
    actor: simulatedRole,
    role: simulatedRole,
    module: 'Team Access',
    action: `Updated ${membersState[idx].email} role preview to ${role}`
  });
  return { ...membersState[idx] };
}

export function listAuditLogs() {
  return auditState.map((a) => ({ ...a }));
}