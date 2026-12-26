/**
 * In-memory demonstration customer store.
 * Records are scoped by companyId for future RLS/tenant isolation and are
 * intentionally NOT persisted to localStorage.
 */
const SEED_CUSTOMERS = [
  {
    id: 'CUS-001',
    companyId: 'cmp-1',
    type: 'Company',
    name: 'Emirates Horizon Properties (Demo)',
    contactPerson: 'Tariq Al Mansoori',
    email: 'procurement@horizon-demo.ae',
    telephone: '+971 4 000 1101',
    mobile: '+971 50 000 1101',
    address: 'Sheikh Zayed Road, Tower B',
    emirate: 'Dubai',
    country: 'United Arab Emirates',
    tradeLicenceNumber: 'CN-DEMO-5501',
    trn: '100000000000001',
    paymentTerms: 'Net 30',
    creditLimit: 250000,
    notes: 'Demonstration contracting client.',
    status: 'Active',
    createdDate: '2026-01-12',
    outstandingBalance: 65000,
    projects: ['PRJ-101 Marina Fit-Out (Demo)'],
    quotations: ['QTN-301 (Accepted)'],
    invoices: ['INV-2041 (AED 65,000 — Issued)'],
    payments: ['PAY-410 (AED 120,000 — Bank transfer)']
  },
  {
    id: 'CUS-002',
    companyId: 'cmp-1',
    type: 'Company',
    name: 'Desert Pearl Interiors (Demo)',
    contactPerson: 'Nadia Haddad',
    email: 'accounts@desertpearl-demo.ae',
    telephone: '+971 4 000 1102',
    mobile: '+971 55 000 1102',
    address: 'Al Quoz Industrial 2',
    emirate: 'Dubai',
    country: 'United Arab Emirates',
    tradeLicenceNumber: 'CN-DEMO-8821',
    trn: '100000000000002',
    paymentTerms: 'Net 15',
    creditLimit: 120000,
    notes: 'Fit-out subcontractor partner.',
    status: 'Active',
    createdDate: '2026-02-04',
    outstandingBalance: 47000,
    projects: ['PRJ-103 Jebel Ali Slab (Demo)'],
    quotations: ['QTN-304 (Sent)'],
    invoices: ['INV-2040 (AED 47,000 — Overdue)'],
    payments: ['PAY-402 (AED 35,000 — Cheque)']
  },
  {
    id: 'CUS-003',
    companyId: 'cmp-1',
    type: 'Government entity',
    name: 'Municipal Facilities Directorate (Demo)',
    contactPerson: 'Eng. Rashid Al Suwaidi',
    email: 'tenders@mfd-demo.ae',
    telephone: '+971 2 000 1103',
    mobile: '+971 50 000 1103',
    address: 'Corniche East',
    emirate: 'Abu Dhabi',
    country: 'United Arab Emirates',
    tradeLicenceNumber: '',
    trn: '',
    paymentTerms: 'Net 45',
    creditLimit: 500000,
    notes: 'Demonstration public sector entity.',
    status: 'Active',
    createdDate: '2026-03-19',
    outstandingBalance: 0,
    projects: ['PRJ-105 Maintenance Lot (Demo)'],
    quotations: ['QTN-309 (Accepted)'],
    invoices: ['INV-2031 (AED 190,000 — Paid)'],
    payments: ['PAY-425 (AED 190,000 — Bank transfer)']
  },
  {
    id: 'CUS-004',
    companyId: 'cmp-2',
    type: 'Individual',
    name: 'Salim Al Kaabi (Demo)',
    contactPerson: 'Salim Al Kaabi',
    email: 'salim.demo@example.ae',
    telephone: '+971 6 000 1104',
    mobile: '+971 52 000 1104',
    address: 'Aljada Villa 14',
    emirate: 'Sharjah',
    country: 'United Arab Emirates',
    tradeLicenceNumber: '',
    trn: '',
    paymentTerms: 'Due on receipt',
    creditLimit: 40000,
    notes: 'Residential MEP inspection.',
    status: 'Archived',
    createdDate: '2026-04-08',
    outstandingBalance: 0,
    projects: ['PRJ-102 MEP Audit (Demo)'],
    quotations: ['QTN-312 (Expired)'],
    invoices: ['INV-2025 (AED 14,500 — Paid)'],
    payments: ['PAY-399 (AED 14,500 — Card)']
  }
];

let customersState = structuredClone(SEED_CUSTOMERS);

export function listCustomers({ companyId = '' } = {}) {
  const filtered = companyId
    ? customersState.filter((c) => c.companyId === companyId)
    : customersState;
  return filtered.map((c) => ({ ...c }));
}

export function getCustomerById(id) {
  const found = customersState.find((c) => c.id === id);
  return found ? { ...found } : null;
}

export function saveCustomer(record) {
  const normalized = {
    companyId: 'cmp-1',
    type: 'Company',
    country: 'United Arab Emirates',
    paymentTerms: 'Net 30',
    creditLimit: 0,
    status: 'Active',
    outstandingBalance: 0,
    projects: [],
    quotations: [],
    invoices: [],
    payments: [],
    ...record
  };

  if (!normalized.id) {
    const nextNum = customersState.length + 1;
    normalized.id = `CUS-${String(nextNum).padStart(3, '0')}`;
    normalized.createdDate = new Date().toISOString().slice(0, 10);
    customersState.push(normalized);
  } else {
    const idx = customersState.findIndex((c) => c.id === normalized.id);
    if (idx >= 0) {
      customersState[idx] = { ...customersState[idx], ...normalized };
    } else {
      customersState.push(normalized);
    }
  }
  return { ...normalized };
}

export function setCustomerStatus(id, status) {
  const idx = customersState.findIndex((c) => c.id === id);
  if (idx < 0) return null;
  customersState[idx] = { ...customersState[idx], status };
  return { ...customersState[idx] };
}