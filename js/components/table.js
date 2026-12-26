import { renderEmptyState } from './empty-state.js';

export function renderTable(container, { columns, rows, sortKey, sortDir = 'asc', onSort, emptyMessage }) {
  if (!container) return;
  container.innerHTML = '';

  if (!rows || rows.length === 0) {
    renderEmptyState(container, {
      title: emptyMessage || 'No records found',
      description: 'Adjust filters or add a new record to populate this table.'
    });
    return;
  }

  const wrap = document.createElement('div');
  wrap.className = 'table-wrap';

  const table = document.createElement('table');
  table.className = 'data-table';

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');

  columns.forEach((col) => {
    const th = document.createElement('th');
    if (col.sortable && typeof onSort === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sort-btn';
      const dirIndicator = sortKey === col.key ? (sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      btn.textContent = `${col.label}${dirIndicator}`;
      btn.addEventListener('click', () => onSort(col.key));
      th.appendChild(btn);
    } else {
      th.textContent = col.label;
    }
    headRow.appendChild(th);
  });

  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  rows.forEach((row) => {
    const tr = document.createElement('tr');
    columns.forEach((col) => {
      const td = document.createElement('td');
      const value = row[col.key] ?? '';
      if (typeof col.render === 'function') {
        td.innerHTML = col.render(value, row);
      } else {
        td.textContent = String(value);
      }
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  wrap.appendChild(table);
  container.appendChild(wrap);
}