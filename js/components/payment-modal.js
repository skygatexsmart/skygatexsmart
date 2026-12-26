import { escapeHtml } from '../utils/sanitize.js';

const METHODS = ['Bank transfer', 'Cash', 'Cheque', 'Card', 'Other'];

export function openPaymentModal(container, {
  title,
  balanceDue,
  defaultMethod = 'Bank transfer',
  onSubmit
}) {
  if (!container) return;

  const safeBalance = Number.isFinite(Number(balanceDue)) ? Math.max(0, Number(balanceDue)) : 0;

  container.innerHTML = `
    <div class="card stack-md" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}" style="border:2px solid var(--color-gold);">
      <div class="toolbar-bar">
        <h3 style="margin:0;font-size:1.05rem;">${escapeHtml(title)}</h3>
        <button type="button" class="btn btn-outline btn-sm" data-close-modal>Close</button>
      </div>
      <div class="text-muted" style="font-size:0.85rem;">
        Remaining balance: <strong>${safeBalance.toFixed(2)} AED</strong> (overpayments are blocked)
      </div>
      <form class="stack-sm" novalidate>
        <div class="dashboard-grid-2">
          <div class="field">
            <label for="pm-amount">Amount (AED)</label>
            <input id="pm-amount" name="amount" type="number" min="0.01" step="0.01" class="input" value="${safeBalance.toFixed(2)}" required />
          </div>
          <div class="field">
            <label for="pm-method">Method</label>
            <select id="pm-method" name="method" class="select">
              ${METHODS.map((m) => `<option value="${m}" ${m === defaultMethod ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="pm-date">Date</label>
            <input id="pm-date" name="date" type="date" class="input" value="${new Date().toISOString().slice(0, 10)}" />
          </div>
          <div class="field">
            <label for="pm-ref">Reference</label>
            <input id="pm-ref" name="reference" type="text" class="input" placeholder="TRX / Cheque #" />
          </div>
        </div>
        <div class="filter-group">
          <button type="submit" class="btn btn-gold btn-sm">Confirm Payment</button>
          <button type="button" class="btn btn-outline btn-sm" data-close-modal>Cancel</button>
        </div>
      </form>
    </div>
  `;
  container.hidden = false;

  const form = container.querySelector('form');
  const amountInput = container.querySelector('#pm-amount');
  amountInput?.focus();

  function close() {
    container.hidden = true;
    container.innerHTML = '';
    document.removeEventListener('keydown', onKeyDown);
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') close();
  }

  document.addEventListener('keydown', onKeyDown);

  container.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-modal]')) close();
  });

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fd = new FormData(form);
    const amount = Number(fd.get('amount') || 0);
    if (!Number.isFinite(amount) || amount <= 0) {
      onSubmit?.({ ok: false, error: 'Enter a valid amount greater than zero.' });
      return;
    }
    if (amount > safeBalance + 0.01) {
      onSubmit?.({ ok: false, error: `Amount exceeds remaining balance (${safeBalance.toFixed(2)} AED).` });
      return;
    }
    const result = await onSubmit?.({
      ok: true,
      amount,
      method: String(fd.get('method') || 'Bank transfer'),
      date: String(fd.get('date') || new Date().toISOString().slice(0, 10)),
      reference: String(fd.get('reference') || '').trim()
    });
    if (result !== false) close();
  });
}