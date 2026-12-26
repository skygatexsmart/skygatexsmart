import { sanitizeCsvCell } from './sanitize.js';

export function downloadCsv(filename, headers, rows) {
  const safeHeaders = Array.isArray(headers) ? headers : [];
  const safeRows = Array.isArray(rows) ? rows : [];
  const lines = [
    safeHeaders.map((header) => sanitizeCsvCell(header)).join(','),
    ...safeRows.map((row) => safeHeaders.map((_, index) => sanitizeCsvCell(row?.[index])).join(','))
  ];
  const csvContent = `\uFEFF${lines.join('\r\n')}`;

  if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || 'export.csv';
    link.hidden = true;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return csvContent;
}

export function exportRowsToCsv(filename, rows) {
  const safeRows = Array.isArray(rows) ? rows : [];
  if (!safeRows.length) {
    return '';
  }

  const headers = Object.keys(safeRows[0]);
  const lines = [
    headers.map((h) => sanitizeCsvCell(h)).join(','),
    ...safeRows.map((row) => headers.map((key) => sanitizeCsvCell(row?.[key])).join(','))
  ];

  const csvContent = `\uFEFF${lines.join('\r\n')}`;

  if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || 'export.csv';
    link.hidden = true;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return csvContent;
}