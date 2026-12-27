import { escapeHtml } from '../utils/sanitize.js';
import { applyLocaleDirection } from '../utils/i18n-rtl.js';

const THEME_STORAGE_KEY = 'skygatex_theme';

export function applyWorkspaceTheme(theme) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', normalized);
  }
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
  } catch {}
  return normalized;
}

try {
  if (typeof window === 'undefined') throw new Error('No window');
  const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === 'dark' || savedTheme === 'light') {
    document.documentElement.setAttribute('data-theme', savedTheme);
  }
} catch {}

export function renderNavbar(container, {
  title = 'Workspace',
  breadcrumbs = [],
  onToggleSidebar = null
} = {}) {
  if (!container) return;

  let savedLocale = null;
  try {
    savedLocale = window.localStorage.getItem('skygatex_locale');
  } catch {}
  if (savedLocale && document.documentElement.getAttribute('lang') !== savedLocale) {
    applyLocaleDirection(savedLocale);
  }
  const currentLocale = document.documentElement.getAttribute('lang') === 'ar' ? 'ar' : 'en';
  const trail = breadcrumbs.map((b) => `<span>${escapeHtml(b)}</span>`).join(' / ');

  container.innerHTML = `
    <div class="navbar-inner toolbar-bar">
      <div class="top-controls">
        <button
          type="button"
          class="btn btn-outline btn-sm"
          data-toggle-sidebar
          aria-label="Toggle navigation menu"
        >
          Menu
        </button>
        <div>
          <div class="text-muted" style="font-size:0.78rem;">${trail}</div>
          <h1 style="margin:0;font-size:1.15rem;">${escapeHtml(title)}</h1>
        </div>
      </div>
      <div class="top-controls">
        <button
          type="button"
          class="btn btn-outline btn-sm"
          data-locale-toggle
          aria-pressed="${currentLocale === 'ar'}"
        >
          ${currentLocale === 'ar' ? 'EN (LTR)' : 'العربية (RTL)'}
        </button>
      </div>
    </div>
  `;

  container.querySelector('[data-toggle-sidebar]')?.addEventListener('click', () => {
    onToggleSidebar?.();
  });

  const localeBtn = container.querySelector('[data-locale-toggle]');
  localeBtn?.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('lang') === 'ar' ? 'en' : 'ar';
    applyLocaleDirection(next);
    renderNavbar(container, { title, breadcrumbs, onToggleSidebar });
  });
}