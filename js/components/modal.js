export function createModalController(backdropEl) {
  if (!backdropEl) {
    throw new Error('Modal backdrop element is required.');
  }

  const titleEl = backdropEl.querySelector('[data-modal-title]');
  const bodyEl = backdropEl.querySelector('[data-modal-body]');
  const closeButtons = backdropEl.querySelectorAll('[data-modal-close]');
  let lastFocused = null;

  function close() {
    backdropEl.hidden = true;
    backdropEl.setAttribute('aria-hidden', 'true');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
      lastFocused = null;
    }
  }

  function open({ title = '', content = '' } = {}) {
    lastFocused = document.activeElement;
    if (titleEl) titleEl.textContent = title;
    if (bodyEl) {
      if (content instanceof Node) {
        bodyEl.replaceChildren(content);
      } else {
        bodyEl.textContent = String(content);
      }
    }
    backdropEl.hidden = false;
    backdropEl.setAttribute('aria-hidden', 'false');
    const focusTarget = backdropEl.querySelector('[data-modal-close]');
    if (focusTarget) focusTarget.focus();
  }

  closeButtons.forEach((btn) => btn.addEventListener('click', close));

  backdropEl.addEventListener('click', (event) => {
    if (event.target === backdropEl) close();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !backdropEl.hidden) {
      close();
    }
  });

  return { open, close };
}