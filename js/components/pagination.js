export function renderPagination(container, { page, pageSize, totalItems, onPageChange }) {
  if (!container) return;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  container.innerHTML = '';
  const wrapper = document.createElement('nav');
  wrapper.className = 'pagination';
  wrapper.setAttribute('aria-label', 'Pagination');

  const summary = document.createElement('span');
  summary.className = 'text-muted';
  summary.textContent = `Page ${currentPage} of ${totalPages} (${totalItems} records)`;

  const controls = document.createElement('div');
  controls.style.display = 'flex';
  controls.style.gap = '0.5rem';

  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = 'btn btn-outline btn-sm';
  prev.textContent = 'Previous';
  prev.disabled = currentPage <= 1;
  prev.addEventListener('click', () => onPageChange(currentPage - 1));

  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'btn btn-outline btn-sm';
  next.textContent = 'Next';
  next.disabled = currentPage >= totalPages;
  next.addEventListener('click', () => onPageChange(currentPage + 1));

  controls.append(prev, next);
  wrapper.append(summary, controls);
  container.appendChild(wrapper);
}