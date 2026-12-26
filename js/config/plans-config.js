export const CURRENCY_CODE = 'AED';

// Illustrative monthly-equivalent display for demo toggle only (not a validated permanent discount)
export const ILLUSTRATIVE_ANNUAL_FACTOR = 0.85;

export const PLANS_CONFIG = [
  {
    id: 'starter',
    name: 'Starter',
    monthlyAed: 29,
    badge: 'Proposed Introductory',
    summary: 'Core quoting, invoicing, and expense tracking for small UAE teams.',
    features: [
      '1 company profile',
      'Up to 20 active projects',
      'Up to 50 customers',
      'Quotations, invoices & expenses',
      'Basic reports'
    ]
  },
  {
    id: 'professional',
    name: 'Professional',
    monthlyAed: 59,
    badge: 'Most Popular (Proposed)',
    featured: true,
    summary: 'Built for project-based profitability, VAT summaries, and payment tracking.',
    features: [
      '1 company profile',
      'Up to 100 active projects',
      'Up to 250 customers',
      'Project profitability & payments',
      'VAT management & advanced reports'
    ]
  },
  {
    id: 'business',
    name: 'Business',
    monthlyAed: 99,
    badge: 'Multi-Company Ready',
    summary: 'Higher configurable limits and multi-company workflows for growing firms.',
    features: [
      'Up to 3 companies',
      'Higher configurable limits',
      'Advanced reporting',
      'Multi-company interface',
      'Planned role permissions'
    ]
  }
];

export const PLANS = PLANS_CONFIG;