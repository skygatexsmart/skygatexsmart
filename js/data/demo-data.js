export const DEMO_COMPANIES = [
  { id: 'cmp-1', name: 'Al Noor Contracting LLC (Demo)', emirate: 'Dubai' },
  { id: 'cmp-2', name: 'Gulf Pulse MEP Services (Demo)', emirate: 'Sharjah' }
];

export const DEMO_PERIOD_SNAPSHOTS = {
  this_month: {
    label: 'This Month',
    revenue: 245000,
    expenses: 178000,
    outstandingReceivables: 112000,
    activeProjects: 6,
    overdueInvoices: 2
  },
  last_month: {
    label: 'Last Month',
    revenue: 210000,
    expenses: 162000,
    outstandingReceivables: 94000,
    activeProjects: 5,
    overdueInvoices: 1
  },
  last_3_months: {
    label: 'Last 3 Months',
    revenue: 640000,
    expenses: 468000,
    outstandingReceivables: 145000,
    activeProjects: 7,
    overdueInvoices: 3
  },
  this_year: {
    label: 'This Year',
    revenue: 1920000,
    expenses: 1415000,
    outstandingReceivables: 168000,
    activeProjects: 8,
    overdueInvoices: 2
  }
};

export const DEMO_PROJECT_PROFITABILITY = [
  { code: 'PRJ-101', name: 'Marina Fit-Out (Demo)', contractValue: 480000, directCost: 332000, status: 'Active' },
  { code: 'PRJ-102', name: 'Al Qasimia MEP Audit (Demo)', contractValue: 190000, directCost: 148000, status: 'Active' },
  { code: 'PRJ-103', name: 'Jebel Ali Warehouse Slab (Demo)', contractValue: 310000, directCost: 338000, status: 'Over Cost' }
];

export const DEMO_INVOICES = [
  { id: 'INV-2041', customer: 'Emirates Horizon (Demo)', amount: 65000, status: 'Issued' },
  { id: 'INV-2040', customer: 'Desert Pearl Interiors (Demo)', amount: 47000, status: 'Overdue' },
  { id: 'INV-2039', customer: 'Falcon Logistics (Demo)', amount: 82000, status: 'Paid' }
];

export const DEMO_EXPENSES = [
  { id: 'EXP-881', category: 'Subcontractors', amount: 54000, status: 'Unpaid' },
  { id: 'EXP-880', category: 'Materials', amount: 31500, status: 'Paid' },
  { id: 'EXP-879', category: 'Equipment', amount: 12500, status: 'Partial' }
];

export const DEMO_PAYMENTS = [
  { id: 'PAY-501', party: 'Falcon Logistics (Demo)', type: 'Incoming', amount: 82000, method: 'Bank transfer' },
  { id: 'PAY-500', party: 'Al Fatah Steel (Demo)', type: 'Outgoing', amount: 31500, method: 'Cheque' }
];

export const DEMO_DEADLINES = [
  { project: 'Marina Fit-Out (Demo)', milestone: 'Handover inspection', dueDate: '2027-01-15', warning: 'Due soon' },
  { project: 'Al Qasimia MEP Audit (Demo)', milestone: 'Final load test', dueDate: '2027-01-28', warning: 'On track' }
];