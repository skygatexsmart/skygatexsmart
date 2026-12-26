export function renderEmptyState(container, { title, description, actionLabel, onAction }) {
  if (!container) return;
  container.innerHTML = '';

  const box = document.createElement('div');
  box.className = 'empty-state';

  const heading = document.createElement('h3');
  heading.textContent = title;
  box.appendChild(heading);

  if (description) {
    const p = document.createElement('p');
    p.className = 'text-muted';
    p.textContent = description;
    box.appendChild(p);
  }

  if (actionLabel && typeof onAction === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-gold btn-sm';
    btn.textContent = actionLabel;
    btn.addEventListener('click', onAction);
    box.appendChild(btn);
  }

  container.appendChild(box);
}