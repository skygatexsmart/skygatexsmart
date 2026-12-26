/**
 * In-memory demonstration project store.
 * Records are scoped by companyId and customerId for future RLS/tenant isolation
 * and are intentionally NOT persisted to localStorage.
 */
const SEED_PROJECTS = [
  {
    id: 'PRJ-101',
    code: 'DXB-FIT-101',
    name: 'Marina Retail Fit-Out (Demo)',
    companyId: 'cmp-1',
    customerId: 'CUS-001',
    category: 'Interior Design & Fit-Out',
    location: 'Dubai Marina, Dubai',
    description: 'Full MEP coordination, joinery installation, and final authority sign-off.',
    startDate: '2026-06-01',
    plannedCompletionDate: '2027-01-12',
    actualCompletionDate: '',
    contractValue: 480000,
    approvedVariations: 45000,
    estimatedCost: 350000,
    actualDirectCost: 312000,
    recognizedRevenue: 390000,
    invoicedAmount: 410000,
    collectedAmount: 345000,
    projectManager: 'Eng. Omar Al Hashimi',
    priority: 'High',
    status: 'Active',
    progress: 78,
    archived: false,
    notes: 'Client approved variation VO-02 for acoustic ceiling panels.',
    expenses: [
      { id: 'EXP-881', item: 'Joinery Subcontractor', amount: 165000, status: 'Partial' },
      { id: 'EXP-882', item: 'Copper Cabling & Materials', amount: 147000, status: 'Paid' }
    ],
    payments: [
      { id: 'PAY-410', date: '2026-10-14', amount: 210000, method: 'Bank transfer' },
      { id: 'PAY-422', date: '2026-11-28', amount: 135000, method: 'Bank transfer' }
    ],
    quotations: ['QTN-301 (Accepted — AED 480,000)', 'QTN-308 (Accepted VO — AED 45,000)'],
    invoices: ['INV-2035 (Paid — AED 210,000)', 'INV-2041 (Partially Paid — AED 200,000)'],
    activity: [
      '2026-12-10: Approved variation VO-02 (+AED 45,000).',
      '2026-11-28: Recorded incoming bank transfer (AED 135,000).'
    ]
  },
  {
    id: 'PRJ-102',
    code: 'SHJ-MEP-102',
    name: 'Al Qasimia MEP Audit (Demo)',
    companyId: 'cmp-2',
    customerId: 'CUS-004',
    category: 'Maintenance & Technical Services',
    location: 'Al Qasimia, Sharjah',
    description: 'Thermal load inspection and chiller maintenance reporting.',
    startDate: '2026-09-15',
    plannedCompletionDate: '2027-02-20',
    actualCompletionDate: '',
    contractValue: 190000,
    approvedVariations: 0,
    estimatedCost: 125000,
    actualDirectCost: 88000,
    recognizedRevenue: 114000,
    invoicedAmount: 114000,
    collectedAmount: 114000,
    projectManager: 'Eng. Fatima Al Nuaimi',
    priority: 'Medium',
    status: 'Active',
    progress: 60,
    archived: false,
    notes: 'Phase 1 report delivered.',
    expenses: [{ id: 'EXP-885', item: 'Diagnostic Crew Labour', amount: 88000, status: 'Paid' }],
    payments: [{ id: 'PAY-430', date: '2026-11-10', amount: 114000, method: 'Cheque' }],
    quotations: ['QTN-304 (Accepted — AED 190,000)'],
    invoices: ['INV-2038 (Paid — AED 114,000)'],
    activity: ['2026-11-10: Collected progress invoice INV-2038.']
  },
  {
    id: 'PRJ-103',
    code: 'JAF-CIV-103',
    name: 'Warehouse Slab & Drainage (Demo)',
    companyId: 'cmp-1',
    customerId: 'CUS-002',
    category: 'Construction & Contracting',
    location: 'Jebel Ali Free Zone, Dubai',
    description: 'Heavy-duty concrete slab casting and perimeter drainage.',
    startDate: '2026-04-01',
    plannedCompletionDate: '2026-12-20',
    actualCompletionDate: '',
    contractValue: 310000,
    approvedVariations: 15000,
    estimatedCost: 240000,
    actualDirectCost: 298000,
    recognizedRevenue: 295000,
    invoicedAmount: 295000,
    collectedAmount: 248000,
    projectManager: 'Eng. Khalid Al Mazrouei',
    priority: 'Urgent',
    status: 'On Hold',
    progress: 90,
    archived: false,
    notes: 'Cost overrun flagged due to ready-mix price spike and rework.',
    expenses: [
      { id: 'EXP-870', item: 'Ready-Mix Concrete', amount: 192000, status: 'Paid' },
      { id: 'EXP-876', item: 'Rebar & Formwork', amount: 106000, status: 'Unpaid' }
    ],
    payments: [{ id: 'PAY-402', date: '2026-09-30', amount: 248000, method: 'Bank transfer' }],
    quotations: ['QTN-295 (Accepted — AED 310,000)'],
    invoices: ['INV-2032 (Partially Paid — AED 295,000)'],
    activity: ['2026-12-18: Placed on hold pending commercial review.']
  },
  {
    id: 'PRJ-104',
    code: 'AUH-ENG-104',
    name: 'Corniche Substation Review (Demo)',
    companyId: 'cmp-1',
    customerId: 'CUS-003',
    category: 'Engineering Consultancy',
    location: 'Abu Dhabi',
    description: 'Preliminary design drawings and compliance review.',
    startDate: '2027-01-10',
    plannedCompletionDate: '2027-05-30',
    actualCompletionDate: '',
    contractValue: 140000,
    approvedVariations: 0,
    estimatedCost: 75000,
    actualDirectCost: 0,
    recognizedRevenue: 0,
    invoicedAmount: 0,
    collectedAmount: 0,
    projectManager: 'Eng. Sara Al Dhaheri',
    priority: 'Low',
    status: 'Planned',
    progress: 0,
    archived: false,
    notes: 'Kickoff scheduled for January.',
    expenses: [],
    payments: [],
    quotations: ['QTN-315 (Sent — AED 140,000)'],
    invoices: [],
    activity: ['2026-12-01: Project created in Planned state.']
  }
];

let projectsState = structuredClone(SEED_PROJECTS);

export function listProjects({ companyId = '', includeArchived = false } = {}) {
  return projectsState
    .filter((p) => (!companyId || p.companyId === companyId) && (includeArchived || !p.archived))
    .map((p) => ({ ...p }));
}

export function getProjectById(id) {
  const found = projectsState.find((p) => p.id === id);
  return found ? { ...found } : null;
}

export function saveProject(record) {
  const normalized = {
    companyId: 'cmp-1',
    customerId: 'CUS-001',
    category: 'Construction & Contracting',
    priority: 'Medium',
    status: 'Draft',
    progress: 0,
    approvedVariations: 0,
    actualDirectCost: 0,
    recognizedRevenue: 0,
    invoicedAmount: 0,
    collectedAmount: 0,
    archived: false,
    expenses: [],
    payments: [],
    quotations: [],
    invoices: [],
    activity: [],
    ...record
  };

  if (!normalized.id) {
    const nextNum = projectsState.length + 101;
    normalized.id = `PRJ-${nextNum}`;
    normalized.activity = [
      ...(normalized.activity || []),
      `${new Date().toISOString().slice(0, 10)}: Project created.`
    ];
    projectsState.push(normalized);
  } else {
    const idx = projectsState.findIndex((p) => p.id === normalized.id);
    const prev = idx >= 0 ? projectsState[idx] : null;
    normalized.expenses = prev?.expenses || normalized.expenses;
    normalized.payments = prev?.payments || normalized.payments;
    normalized.quotations = prev?.quotations || normalized.quotations;
    normalized.invoices = prev?.invoices || normalized.invoices;
    normalized.activity = [
      ...(prev?.activity || []),
      `${new Date().toISOString().slice(0, 10)}: Project details updated (${normalized.status}).`
    ];
    if (idx >= 0) {
      projectsState[idx] = { ...prev, ...normalized };
    } else {
      projectsState.push(normalized);
    }
  }
  return { ...normalized };
}

export function setProjectArchived(id, archived) {
  const idx = projectsState.findIndex((p) => p.id === id);
  if (idx < 0) return null;
  projectsState[idx] = {
    ...projectsState[idx],
    archived: Boolean(archived),
    activity: [
      ...(projectsState[idx].activity || []),
      `${new Date().toISOString().slice(0, 10)}: ${archived ? 'Archived' : 'Restored'} project.`
    ]
  };
  return { ...projectsState[idx] };
}