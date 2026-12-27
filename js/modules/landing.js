import { CURRENCY_CODE, ILLUSTRATIVE_ANNUAL_FACTOR, PLANS_CONFIG } from '../config/plans-config.js';

const LANDING_AR = {
  'UAE Pre-Release: Project-based financial management for SMEs — demonstration build in progress.':
    'الإصدار التجريبي المسبق في الإمارات: إدارة مالية قائمة على المشاريع للشركات الصغيرة والمتوسطة — نسخة تجريبية قيد التطوير.',
  'Dismiss': 'إغلاق',
  'Menu': 'القائمة',
  'Home': 'الرئيسية',
  'Features': 'الميزات',
  'How It Works': 'كيف يعمل',
  'Pricing': 'الأسعار',
  'FAQ': 'الأسئلة الشائعة',
  'Contact': 'اتصل بنا',
  'Login': 'تسجيل الدخول',
  'Get Started': 'ابدأ الآن',
  'UAE SME Platform • AED Default': 'منصة للشركات الصغيرة والمتوسطة في الإمارات • الدرهم AED افتراضي',
  'Manage Your Business Smarter.': 'أدِر أعمالك بذكاء أكبر.',
  'Manage customers, projects, quotations, invoices, expenses, payments and profitability from one powerful business management platform designed for growing UAE businesses. Know where your project money is going and which projects are making or losing money.':
    'أدِر العملاء والمشاريع وعروض الأسعار والفواتير والمصروفات والمدفوعات والربحية من منصة واحدة قوية لإدارة الأعمال مصممة للشركات الإماراتية المتنامية. اعرف أين تُنفق أموال مشاريعك وأي المشاريع تحقق ربحاً أو خسارة.',
  'Request Trial Access (Planned)': 'طلب تجربة الوصول (مخطط)',
  'Explore Features': 'استكشف الميزات',
  'Project Profitability Snapshot': 'ملخص ربحية المشاريع',
  'Demonstration Data': 'بيانات تجريبية',
  'Total Revenue': 'إجمالي الإيرادات',
  'Total Expenses': 'إجمالي المصروفات',
  'Net Profit': 'صافي الربح',
  'Active Projects': 'المشاريع النشطة',
  'Outstanding Invoices': 'الفواتير المستحقة',
  'Core Modules & Planned Capabilities': 'الوحدات الأساسية والإمكانات المخططة',
  'Built around project-level cost visibility rather than standalone invoicing.': 'مصمم لرؤية التكاليف على مستوى المشروع بدلاً من الفوترة المنفصلة.',
  'Track contracts, variations, milestones, and deadlines.': 'تتبع العقود والأوامر التغييرية والمعالم والمواعيد النهائية.',
  'Maintain companies, entities, TRN notes, and balances.': 'إدارة الشركات والكيانات وملاحظات رقم التسجيل الضريبي والأرصدة.',
  'Prepare commercial quotes and printable invoice drafts.': 'إعداد عروض تجارية مساحية ومسودات فواتير قابلة للطباعة.',
  'Categorize materials, subcontractors, and overhead.': 'تصنيف المواد والمقاولين الفرعيين والتكاليف العامة.',
  'Log incoming receipts and outgoing supplier payments.': 'تسجيل المقبوضات الواردة ومدفوعات الموردين الصادرة.',
  'Compare estimated vs. realized gross margins per job.': 'مقارنة هوامش الربح الإجمالية التقديرية والفعلية لكل مشروع.',
  'Configurable UAE VAT calculators and summaries.': 'حاسبات ومُلخصات ضريبة القيمة المضافة الإماراتية قابلة للتهيئة.',
  'Exportable CSV summaries and management views.': 'مُلخصات CSV قابلة للتصدير وعروض إدارية.',
  'Planned architecture for accredited provider integration.': 'بنية مخططة للتكامل مع مزود معتمد.',
  'Not connected — Future integration': 'غير متصل — تكامل مستقبلي',
  'Construction and Contracting': 'إنشاءات ومقاولات',
  'Engineering Consultancies': 'الاستشارات الهندسية',
  'Maintenance and Technical Services': 'الصيانة والخدمات الفنية',
  'Trading Companies': 'شركات التجارة',
  'Interior Design Companies': 'شركات التصميم الداخلي',
  'Digital and Professional Services': 'الخدمات الرقمية والمهنية',
  '1. Create Your Account': '1. إنشاء حسابك',
  'Register your workspace access (Stage 03).': 'سجّل وصولك إلى مساحة العمل (المرحلة 03).',
  '2. Set Up Your Company': '2. إعداد شركتك',
  'Configure trade details, AED currency, and VAT settings.': 'تهيئة بيانات التجارة والعملة AED وإعدادات ضريبة القيمة المضافة.',
  '3. Manage Your Business': '3. إدارة أعمالك',
  'Record quotations, invoices, expenses, and payments.': 'تسجيل عروض الأسعار والفواتير والمصروفات والمدفوعات.',
  '4. Monitor Your Profitability': '4. مراقبة ربحيتك',
  'Review live project margins and cash movement.': 'مراجعة هوامش المشاريع وحركة النقدية.',
  'Configurable placeholder pricing for planning; billing is not active yet.': 'أسعار توضيحية قابلة للتهيئة للتخطيط؛ الفوترة غير مفعلة بعد.',
  'Monthly': 'شهري',
  'Yearly (Illustrative Demo)': 'سنوي (عرض تجريبي توضيحي)',
  'Starter': 'الباقة الأساسية',
  'Professional': 'الباقة الاحترافية',
  'Business': 'الباقة التجارية',
  'Request Early Access': 'طلب الوصول المبكر',
  'Who is the application designed for?': 'لمن صُممت التطبيق؟',
  'Can I manage multiple projects?': 'هل يمكنني إدارة عدة مشاريع؟',
  'Can I track project profitability?': 'هل يمكنني تتبع ربحية المشاريع؟',
  'Does the application support VAT calculations?': 'هل يدعم التطبيق حسابات ضريبة القيمة المضافة؟',
  'Is Arabic supported?': 'هل يدعم التطبيق العربية؟',
  'Is electronic invoicing available?': 'هل الفوترة الإلكترونية متاحة؟',
  'How is company data protected?': 'كيف يتم حماية بيانات الشركة؟',
  'Can I change or cancel my subscription?': 'هل يمكنني تغيير الاشتراك أو إلغاؤه؟',
  'Project Management': 'إدارة المشاريع',
  'Customer Management': 'إدارة العملاء',
  'Quotations and Invoices': 'عروض الأسعار والفواتير',
  'Expense Tracking': 'تتبع المصروفات',
  'Payment Management': 'إدارة المدفوعات',
  'Project Profitability': 'ربحية المشاريع',
  'VAT Management': 'إدارة ضريبة القيمة المضافة',
  'Business Reports': 'تقارير الأعمال',
  'Future E-Invoicing Integration': 'تكامل الفوترة الإلكترونية المستقبلي',
  'Built for UAE Commercial Sectors': 'مصمم للقطاعات التجارية الإماراتية',
  'How It Works': 'كيف يعمل',
  'Proposed Introductory Packages': 'الباقات التمهيدية المقترحة',
  'Frequently Asked Questions': 'الأسئلة الشائعة',
  'Contact Sky GateX Technology': 'تواصل مع سكاي جيت إكس تكنولوجي',
  'Back to top': 'العودة للأعلى',
  'Product': 'المنتج',
  'Navigation': 'التنقل',
  'Legal & Support': 'قانوني ودعم',
  'Privacy Policy (Pending)': 'سياسة الخصوصية (قيد الانتظار)',
  'Terms of Service (Pending)': 'شروط الخدمة (قيد الانتظار)',
  'Manage Your Business Smarter. Built by Sky GateX Technology for UAE SMEs.':
    'أدِر أعمالك بذكاء أكبر. صُمم بواسطة سكاي جيت إكس تكنولوجي للشركات الصغيرة والمتوسطة في الإمارات.'
};

const landingOriginalText = new WeakMap();

function translateLanding(locale) {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    if (!landingOriginalText.has(node)) landingOriginalText.set(node, node.nodeValue);
    const original = landingOriginalText.get(node);
    const trimmed = original.trim();
    if (locale === 'ar') {
      const exact = LANDING_AR[trimmed];
      if (exact) node.nodeValue = original.replace(trimmed, exact);
    } else {
      node.nodeValue = original;
    }
  });
}

function initLandingLanguage() {
  const button = document.querySelector('[data-language-toggle]');
  const saved = (() => {
    try { return window.localStorage.getItem('skygatex_locale') || 'en'; } catch { return 'en'; }
  })();
  let locale = saved === 'ar' ? 'ar' : 'en';

  const apply = (next) => {
    locale = next === 'ar' ? 'ar' : 'en';
    document.documentElement.setAttribute('lang', locale);
    document.documentElement.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
    try { window.localStorage.setItem('skygatex_locale', locale); } catch {}
    translateLanding(locale);
    if (button) {
      button.textContent = locale === 'ar' ? 'English' : 'العربية';
      button.setAttribute('aria-pressed', String(locale === 'ar'));
    }
  };

  button?.addEventListener('click', () => apply(locale === 'ar' ? 'en' : 'ar'));
  apply(locale);
}

function formatAed(amount) {
  return `${CURRENCY_CODE} ${Number(amount).toFixed(2)}`;
}

export function initLandingPage() {
  initLandingLanguage();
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
    if (document.documentElement.getAttribute('lang') === 'ar') translateLanding('ar');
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