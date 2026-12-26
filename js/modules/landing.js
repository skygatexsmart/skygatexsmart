import { CURRENCY_CODE, ILLUSTRATIVE_ANNUAL_FACTOR, PLANS_CONFIG } from '../config/plans-config.js';

function formatAed(amount) {
  return `${CURRENCY_CODE} ${Number(amount).toFixed(2)}`;
}

export function initLandingPage() {
  const announcement = document.querySelector('[data-announcement]');
  const closeAnnouncementBtn = document.querySelector('[data-close-announcement]');
  if (announcement && closeAnnouncementBtn) {
    closeAnnouncementBtn.addEventListener('click', () => {
      announcement.hidden = true;
    });
  }

  const navToggle = document.querySelector('[data-nav-toggle]');
  const navLinks = document.querySelector('[data-nav-links]');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      navLinks.classList.toggle('is-open', !expanded);
    });
  }

  const plansGrid = document.querySelector('[data-plans-grid]');
  const billingButtons = document.querySelectorAll('[data-billing]');
  let billingMode = 'monthly';

  function renderPlans() {
    if (!plansGrid) return;
    plansGrid.innerHTML = PLANS_CONFIG.map((plan) => {
      const displayedPrice =
        billingMode === 'yearly'
          ? plan.monthlyAed * ILLUSTRATIVE_ANNUAL_FACTOR
          : plan.monthlyAed;
      const cadenceNote =
        billingMode === 'yearly'
          ? '/month (illustrative annual demo)'
          : '/month (proposed)';

      return `
        <article class="card ${plan.featured ? 'featured' : ''}">
          <span class="demo-badge">${plan.badge}</span>
          <h3>${plan.name}</h3>
          <p class="price-amount">${formatAed(displayedPrice)}</p>
          <p class="kpi-label">${cadenceNote}</p>
          <p>${plan.summary}</p>
          <ul>
            ${plan.features.map((item) => `<li>${item}</li>`).join('')}
          </ul>
          <a class="btn btn-secondary" href="#contact">Request Early Access</a>
        </article>
      `;
    }).join('');
  }

  billingButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      billingMode = btn.dataset.billing === 'yearly' ? 'yearly' : 'monthly';
      billingButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderPlans();
    });
  });
  renderPlans();

  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  const contactForm = document.querySelector('[data-contact-form]');
  const contactStatus = document.querySelector('[data-contact-status]');
  if (contactForm && contactStatus) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(contactForm);
      const name = String(data.get('fullName') || '').trim();
      const company = String(data.get('companyName') || '').trim();
      const email = String(data.get('email') || '').trim();
      const consent = data.get('consent') === 'on';

      if (!name || !company || !email || !consent) {
        contactStatus.textContent = 'Please complete all required fields and accept the consent checkbox.';
        return;
      }

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailValid) {
        contactStatus.textContent = 'Please enter a valid email address.';
        return;
      }

      contactStatus.textContent =
        'Validated locally only. Real message delivery is unavailable until connected to a backend or email service.';
    });
  }
}

initLandingPage();