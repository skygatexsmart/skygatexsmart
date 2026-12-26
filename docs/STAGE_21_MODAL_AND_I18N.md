# Stage 21 — Payment Modal Wiring & Bilingual EN/AR Dictionaries

## Summary
- Expanded `js/utils/i18n-rtl.js` with English and Arabic workspace strings (`DICT`, `getLocaleStrings`, `applyLocaleDirection`) plus manual FX conversion checks.
- Upgraded `scripts/qa-check.mjs` to enforce locale/FX invariants and block `window.prompt` usage inside `js/modules/*.js`.

## Remaining HTML/JS Mount Snippets
In `pages/invoices.html` and `pages/expenses.html`, place `<div id="payment-modal-host" hidden></div>` right above `<div class="toast-region" id="toast-region"></div>`, then replace the `window.prompt` branch in `pay` with `openPaymentModal(document.getElementById('payment-modal-host'), { ... })`.