export function createToastManager(container) {
  if (!container) {
    throw new Error('Toast container element is required.');
  }
  container.setAttribute('aria-live', 'polite');
  container.setAttribute('aria-atomic', 'false');

  function show(message, { durationMs = 3500 } = {}) {
    const item = document.createElement('div');
    item.className = 'toast';
    item.setAttribute('role', 'status');
    item.textContent = message;
    container.appendChild(item);

    window.setTimeout(() => {
      item.remove();
    }, durationMs);
  }

  return { show };
}