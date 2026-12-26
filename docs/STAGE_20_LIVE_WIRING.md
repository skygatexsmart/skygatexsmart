# Stage 20 — Live Supabase Wiring & Accessible Payment Modals

## Summary
- Added `js/components/payment-modal.js` to replace browser `window.prompt` dialogs with keyboard-dismissible (`Escape`), XSS-safe payment modals that block overpayments before submission.
- Added `js/services/supabase-repository.js` providing tenant-scoped reads, upserts, and `record_payment_atomic` RPC calls with automatic fallback to demonstration state and redacted telemetry logging.

## Next Wiring Steps
1. Add `<div id="payment-modal-host" hidden></div>` to `pages/invoices.html` and `pages/expenses.html` and call `openPaymentModal` inside each module's `pay` action.
2. Replace remaining synchronous `list*`/`save*` calls inside each module with `fetchTenantRows` and `upsertTenantRow` once staging RLS policies are verified.