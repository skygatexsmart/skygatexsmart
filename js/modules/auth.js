import {
  getRememberedEmail,
  login,
  register,
  requestPasswordReset,
  confirmPasswordReset
} from '../services/auth-service.js';
import { applyLocaleDirection } from '../utils/i18n-rtl.js';

try {
  const savedLocale = window.localStorage.getItem('skygatex_locale');
  if (savedLocale === 'ar' || savedLocale === 'en') applyLocaleDirection(savedLocale);
} catch {}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setFieldError(input, message) {
  if (!input) return;
  const errorId = input.getAttribute('aria-describedby');
  const errorEl = errorId ? document.getElementById(errorId) : null;
  if (message) {
    input.setAttribute('aria-invalid', 'true');
    if (errorEl) errorEl.textContent = message;
  } else {
    input.removeAttribute('aria-invalid');
    if (errorEl) errorEl.textContent = '';
  }
}

export function evaluatePasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;

  const levels = [
    { width: '0%', color: 'transparent', label: 'Enter at least 8 characters.' },
    { width: '25%', color: '#DC2626', label: 'Weak — add uppercase, numbers, or symbols.' },
    { width: '50%', color: '#F59E0B', label: 'Fair — consider 12+ characters.' },
    { width: '75%', color: '#2563EB', label: 'Good — add a symbol for extra strength.' },
    { width: '100%', color: '#16A34A', label: 'Strong password.' }
  ];
  return levels[score] || levels[0];
}

function wirePasswordToggles() {
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    const targetId = btn.getAttribute('data-toggle-password');
    const input = targetId ? document.getElementById(targetId) : null;
    if (!input) return;
    btn.addEventListener('click', () => {
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      btn.setAttribute('aria-pressed', String(isPassword));
      btn.textContent = isPassword ? 'Hide' : 'Show';
    });
  });
}

function wireStrengthMeter() {
  const passwordInput = document.querySelector('[data-password-strength]');
  const bar = document.querySelector('[data-strength-bar]');
  const text = document.querySelector('[data-strength-text]');
  if (!passwordInput || !bar || !text) return;

  const update = () => {
    const level = evaluatePasswordStrength(passwordInput.value);
    bar.style.width = level.width;
    bar.style.backgroundColor = level.color;
    text.textContent = level.label;
  };
  passwordInput.addEventListener('input', update);
  update();
}

function setSubmitting(form, isLoading) {
  const submitBtn = form.querySelector('button[type="submit"]');
  if (!submitBtn) return;
  submitBtn.disabled = isLoading;
  submitBtn.dataset.originalLabel = submitBtn.dataset.originalLabel || submitBtn.textContent;
  submitBtn.textContent = isLoading ? 'Please wait...' : submitBtn.dataset.originalLabel;
}

function initLoginForm(form, statusEl) {
  const emailInput = form.elements.email;
  const passwordInput = form.elements.password;
  const rememberInput = form.elements.rememberEmail;

  const savedEmail = getRememberedEmail();
  if (savedEmail && emailInput) {
    emailInput.value = savedEmail;
    if (rememberInput) rememberInput.checked = true;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = String(emailInput?.value || '').trim();
    const password = String(passwordInput?.value || '');
    let valid = true;

    if (!email || !EMAIL_REGEX.test(email)) {
      setFieldError(emailInput, 'Enter a valid email address.');
      valid = false;
    } else {
      setFieldError(emailInput, '');
    }

    if (!password) {
      setFieldError(passwordInput, 'Password is required.');
      valid = false;
    } else {
      setFieldError(passwordInput, '');
    }

    if (!valid) {
      statusEl.textContent = 'Please fix the highlighted login fields.';
      return;
    }

    setSubmitting(form, true);
    const result = await login({
      email,
      password,
      rememberEmail: Boolean(rememberInput?.checked)
    });
    setSubmitting(form, false);
    statusEl.textContent = result.message;
    if (result.ok) {
      window.location.assign('./dashboard.html');
    }
  });
}

function initRegisterForm(form, statusEl) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fullNameInput = form.elements.fullName;
    const companyInput = form.elements.companyName;
    const emailInput = form.elements.email;
    const phoneInput = form.elements.phone;
    const passwordInput = form.elements.password;
    const confirmInput = form.elements.confirmPassword;
    const termsInput = form.elements.acceptTerms;

    let valid = true;
    const fullName = String(fullNameInput?.value || '').trim();
    const companyName = String(companyInput?.value || '').trim();
    const email = String(emailInput?.value || '').trim();
    const phone = String(phoneInput?.value || '').trim();
    const password = String(passwordInput?.value || '');
    const confirmPassword = String(confirmInput?.value || '');

    if (!fullName) {
      setFieldError(fullNameInput, 'Full name is required.');
      valid = false;
    } else setFieldError(fullNameInput, '');

    if (!companyName) {
      setFieldError(companyInput, 'Company name is required.');
      valid = false;
    } else setFieldError(companyInput, '');

    if (!email || !EMAIL_REGEX.test(email)) {
      setFieldError(emailInput, 'Enter a valid email address.');
      valid = false;
    } else setFieldError(emailInput, '');

    if (!phone || phone.length < 7) {
      setFieldError(phoneInput, 'Enter a valid telephone number.');
      valid = false;
    } else setFieldError(phoneInput, '');

    if (password.length < 8) {
      setFieldError(passwordInput, 'Password must be at least 8 characters.');
      valid = false;
    } else setFieldError(passwordInput, '');

    if (confirmPassword !== password || !confirmPassword) {
      setFieldError(confirmInput, 'Passwords must match.');
      valid = false;
    } else setFieldError(confirmInput, '');

    if (!termsInput?.checked) {
      valid = false;
      statusEl.textContent = 'Please accept the pending terms notice to continue.';
    }

    if (!valid) {
      if (!termsInput?.checked) return;
      statusEl.textContent = 'Please review the highlighted registration fields.';
      return;
    }

    setSubmitting(form, true);
    const result = await register({ fullName, companyName, email, phone, password });
    setSubmitting(form, false);
    statusEl.textContent = result.message;
  });
}

function initForgotForm(form, statusEl) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const emailInput = form.elements.email;
    const email = String(emailInput?.value || '').trim();
    if (!email || !EMAIL_REGEX.test(email)) {
      setFieldError(emailInput, 'Enter a valid email address.');
      statusEl.textContent = 'Please enter a valid email address.';
      return;
    }
    setFieldError(emailInput, '');
    setSubmitting(form, true);
    const result = await requestPasswordReset({ email });
    setSubmitting(form, false);
    statusEl.textContent = result.message;
  });
}

function initResetForm(form, statusEl) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const passwordInput = form.elements.password;
    const confirmInput = form.elements.confirmPassword;
    const password = String(passwordInput?.value || '');
    const confirmPassword = String(confirmInput?.value || '');
    let valid = true;

    if (password.length < 8) {
      setFieldError(passwordInput, 'Password must be at least 8 characters.');
      valid = false;
    } else setFieldError(passwordInput, '');

    if (confirmPassword !== password || !confirmPassword) {
      setFieldError(confirmInput, 'Passwords must match.');
      valid = false;
    } else setFieldError(confirmInput, '');

    if (!valid) {
      statusEl.textContent = 'Please fix the highlighted password fields.';
      return;
    }

    setSubmitting(form, true);
    const result = await confirmPasswordReset(password);
    setSubmitting(form, false);
    statusEl.textContent = result.message;
  });
}

export function initAuthPage() {
  wirePasswordToggles();
  wireStrengthMeter();

  const form = document.querySelector('[data-auth-form]');
  const statusEl = document.querySelector('[data-auth-status]');
  if (!form || !statusEl) return;

  const mode = form.dataset.authMode;
  if (mode === 'login') initLoginForm(form, statusEl);
  else if (mode === 'register') initRegisterForm(form, statusEl);
  else if (mode === 'forgot') initForgotForm(form, statusEl);
  else if (mode === 'reset') initResetForm(form, statusEl);
}

initAuthPage();