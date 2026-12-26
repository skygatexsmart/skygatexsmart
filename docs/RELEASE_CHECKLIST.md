# Sky GateX Smart Business — Stage 16 Release Checklist

## Functional & Workflow Checks
- [ ] `npm run qa` exits with code 0.
- [ ] `npm run build` and `npm run preview` succeed with zero Rollup warnings.
- [ ] Sidebar navigation highlights the active route with `aria-current="page"` across all workspace pages.
- [ ] Projects: List & Kanban views, 6 statuses, deadline badges, 8 detail tabs, archive/restore.
- [ ] Quotations: Dynamic line items, discount/VAT math, expiry badges, `QUOTATION — NOT AN INVOICE` A4 print preview.
- [ ] Invoices: Standard/Progress/Final types, quotation conversion, overpayment block, e-invoicing non-connection notice.
- [ ] Expenses: All 16 categories, local receipt preview cleanup, partial outgoing payments, VAT review notice.
- [ ] Payments: Incoming/outgoing allocation, 5 payment methods, reversal preparation, cash-flow vs. profit banner.
- [ ] Reports: VAT summary, P&L, cash flow, AR/AP aging, project profitability, CSV export, FTA verification disclaimer.
- [ ] Settings & Team Access: Theme/currency toggles, plan preview, role simulation, audit log, non-enforcement notices.

## Security & Data Integrity
- [ ] `escapeHtml` applied to dynamic HTML rendering paths.
- [ ] `sanitizeCsvCell` neutralizes `=`, `+`, `-`, `@`, `\t`, and `\r` formula prefixes.
- [ ] Zero-denominator and `NaN` inputs return `0` without crashing UI totals.
- [ ] Overpayments are rejected with explicit error feedback.

## Visual, RTL & Print
- [ ] Verified at `1440px`, `1024px`, and `390px` viewports.
- [ ] `Light` and `Dark` themes render with readable contrast.
- [ ] `window.print()` hides `.no-print` chrome cleanly.