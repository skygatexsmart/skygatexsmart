const DICT = {
  en: {
    brand: 'Sky GateX',
    demoBadge: 'Demo Workspace',
    landing: 'Landing Page',
    confirmPayment: 'Confirm Payment',
    cancel: 'Cancel',
    vatDisclaimer: 'Preliminary Demonstration Reports: Verify with a UAE tax advisor before FTA / EmaraTax filing.',
    einvoiceNotice: 'Electronic invoicing: Not connected / Future integration.'
  },
  ar: {
    brand: 'سكاي جيت إكس',
    demoBadge: 'مساحة عمل تجريبية',
    landing: 'الصفحة الرئيسية',
    confirmPayment: 'تأكيد الدفعة',
    cancel: 'إلغاء',
    vatDisclaimer: 'تقارير تجريبية أولية: يجب التحقق مع مستشار ضريبي في الإمارات قبل الإقرار أمام الهيئة الاتحادية للضرائب.',
    einvoiceNotice: 'الفوترة الإلكترونية: غير متصلة / تكامل مستقبلي.'
  }
};

const AR_TEXT = {
  'Dashboard': 'لوحة التحكم',
  'Companies': 'الشركات',
  'Customers': 'العملاء',
  'Projects': 'المشاريع',
  'Quotations': 'عروض الأسعار',
  'Invoices': 'الفواتير',
  'Expenses': 'المصروفات',
  'Payments': 'المدفوعات',
  'VAT & Reports': 'الضريبة والتقارير',
  'Team Access': 'صلاحيات الفريق',
  'Settings': 'الإعدادات',
  'Landing Page': 'الصفحة الرئيسية',
  'Menu': 'القائمة',
  'Workspace': 'مساحة العمل',
  'Company': 'الشركة',
  'Company Profile & Onboarding': 'ملف الشركة والتهيئة',
  'Customer': 'عميل',
  'Customer Management': 'إدارة العملاء',
  'Invoice Management': 'إدارة الفواتير',
  'Expense Management': 'إدارة المصروفات',
  'Incoming & Outgoing Payments': 'المدفوعات الواردة والصادرة',
  'Project Management': 'إدارة المشاريع',
  'Quotation Management': 'إدارة عروض الأسعار',
  'UAE VAT & Accounting Reports': 'تقارير ضريبة القيمة المضافة والمحاسبة في الإمارات',
  'Settings & Subscription': 'الإعدادات والاشتراك',
  'Team Access & Audit Log': 'صلاحيات الفريق وسجل التدقيق',
  'Active Company (UI selector only)': 'الشركة النشطة (اختيار واجهة فقط)',
  'Session Memory Only: Sensitive trade licence and TRN fields are not saved in localStorage and are not verified against UAE authorities.':
    'البيانات في ذاكرة الجلسة فقط: لا يتم حفظ بيانات الرخصة التجارية ورقم التسجيل الضريبي في التخزين المحلي ولا يتم التحقق منها لدى الجهات الإماراتية.',
  'Demonstration Records Only: Customer records live in session memory (not localStorage) and are scoped by company ID for future isolation.':
    'سجلات تجريبية فقط: تحفظ بيانات العملاء في ذاكرة الجلسة (وليست في التخزين المحلي) ويتم فصلها حسب الشركة للاستخدام المستقبلي.',
  'Add Customer': 'إضافة عميل',
  'All Types': 'جميع الأنواع',
  'All Statuses': 'جميع الحالات',
  'Export Demo CSV': 'تصدير CSV تجريبي',
  'Customer Record': 'سجل العميل',
  'Company scope (demo)': 'نطاق الشركة (تجريبي)',
  'Customer type': 'نوع العميل',
  'Company or individual name *': 'اسم الشركة أو الفرد *',
  'Contact person': 'جهة الاتصال',
  'Telephone': 'الهاتف',
  'Mobile': 'الجوال',
  'Emirate': 'الإمارة',
  'Country': 'الدولة',
  'TRN': 'رقم التسجيل الضريبي',
  'Credit limit (AED)': 'حد الائتمان (درهم)',
  'Payment terms': 'شروط الدفع',
  'Payment Terms': 'شروط الدفع',
  'Setup Completion': 'نسبة اكتمال الإعداد',
  'Missing Information Indicators': 'مؤشرات المعلومات الناقصـة',
  'Business Information': 'معلومات العمل',
  'Contact Information': 'معلومات الاتصال',
  'Legal company name *': 'الاسم القانوني للشركة *',
  'Trading name': 'الاسم التجاري',
  'Business category': 'فئة النشاط',
  'Legal structure': 'الشكل القانوني',
  'Trade licence number': 'رقم الرخصة التجارية',
  'Licensing authority': 'جهة الترخيص',
  'Company Logo (Preview Only)': 'شعار الشركة (معاينة فقط)',
  'Remove Logo': 'إزالة الشعار',
  'New Company Draft': 'مسودة شركة جديدة',
  'Step 1 of 4': 'الخطوة 1 من 4',
  'Step 2 of 4': 'الخطوة 2 من 4',
  'Step 3 of 4': 'الخطوة 3 من 4',
  'Step 4 of 4': 'الخطوة 4 من 4',
  'Export CSV': 'تصدير CSV',
  'Search ID, name, contact...': 'البحث بالرقم أو الاسم أو جهة الاتصال...',
  'Search': 'بحث',
  'Filter': 'تصفية',
  'All': 'الكل',
  'Save': 'حفظ',
  'Cancel': 'إلغاء',
  'Edit': 'تعديل',
  'Delete': 'حذف',
  'Add': 'إضافة',
  'Create': 'إنشاء',
  'Submit': 'إرسال',
  'Close': 'إغلاق',
  'Confirm': 'تأكيد',
  'Status': 'الحالة',
  'Name': 'الاسم',
  'Email': 'البريد الإلكتروني',
  'Phone': 'الهاتف',
  'Address': 'العنوان',
  'Type': 'النوع',
  'Active': 'نشط',
  'Inactive': 'غير نشط',
  'Notifications (2)': 'الإشعارات (2)',
  'Main Dashboard': 'لوحة التحكم الرئيسية',
  'This month': 'هذا الشهر',
  'Last month': 'الشهر الماضي',
  'Last three months': 'آخر ثلاثة أشهر',
  'This year': 'هذه السنة',
  'Custom period': 'فترة مخصصة',
  'Demonstration Data Only: Figures shown are fictional UAE SME records for UI and calculation verification.':
    'بيانات تجريبية فقط: الأرقام المعروضة سجلات وهمية لشركات إماراتية صغيرة ومتوسطة للتحقق من واجهة المستخدم والحسابات.',
  'Search projects, invoices...': 'البحث في المشاريع والفواتير...',
  'Quick Actions': 'إجراءات سريعة',
  'Revenue': 'الإيرادات',
  'Expenses': 'المصروفات',
  'Profit': 'الربح',
  'Balance': 'الرصيد',
  'Previous': 'السابق',
  'Next': 'التالي',
  'Page': 'الصفحة',
  'of': 'من',
  'Loading': 'جارٍ التحميل',
  'No records found': 'لا توجد سجلات',
  'Sign in': 'تسجيل الدخول',
  'Sign out': 'تسجيل الخروج',
  'Logout': 'تسجيل الخروج',
  'Create Account': 'إنشاء حساب',
  'Start Your Workspace': 'ابدأ مساحة عملك',
  'Full name': 'الاسم الكامل',
  'Company name': 'اسم الشركة',
  'Email address': 'البريد الإلكتروني',
  'Telephone': 'الهاتف',
  'Password': 'كلمة المرور',
  'Confirm password': 'تأكيد كلمة المرور',
  'I accept the pending terms notice': 'أوافق على إشعار الشروط المعلق',
  'Create account': 'إنشاء حساب',
  'Sign In': 'تسجيل الدخول',
  'Remember this email': 'تذكر هذا البريد الإلكتروني',
  'Forgot password?': 'هل نسيت كلمة المرور؟',
  'Forgot Password': 'نسيت كلمة المرور',
  'Reset Password': 'إعادة تعيين كلمة المرور',
  'New password': 'كلمة مرور جديدة',
  'Registered email address': 'البريد الإلكتروني المسجل',
  'Send reset link': 'إرسال رابط إعادة التعيين',
  'Back to login': 'العودة لتسجيل الدخول',
  'Back to Landing Page': 'العودة للصفحة الرئيسية',
  'Show': 'إظهار',
  'Hide': 'إخفاء',
  'Account registration is powered by Supabase Authentication.': 'إنشاء الحسابات مدعوم بواسطة مصادقة سوبابيس.',
  'Sign in with your Supabase account.': 'سجّل الدخول باستخدام حساب سوبابيس.',
  'Supabase will send a password recovery link if the account exists.': 'سيرسل سوبابيس رابط استعادة كلمة المرور إذا كان الحساب موجوداً.',
  'Update your password through Supabase Authentication.': 'حدّث كلمة المرور عبر مصادقة سوبابيس.',
  '1. Business Information': '1. معلومات العمل',
  '2. Contact Information': '2. معلومات الاتصال',
  '3. Tax & Financial Settings': '3. إعدادات الضريبة والشؤون المالية',
  '4. Review & Save': '4. المراجعة والحفظ',
  'Previous': 'السابق',
  'Next': 'التالي',
  'Save Company': 'حفظ الشركة',
  '+ New Company Draft': 'مسودة شركة جديدة',
  'Add Customer': 'إضافة عميل',
  'Customers': 'العملاء',
  'Customer Details': 'بيانات العميل',
  'Customer Management': 'إدارة العملاء',
  'Export': 'تصدير',
  'Company': 'الشركة',
  'Projects': 'المشاريع',
  'Project': 'المشروع',
  'Project Code': 'رمز المشروع',
  'Project Name': 'اسم المشروع',
  'Location': 'الموقع',
  'Manager': 'المدير',
  'Start Date': 'تاريخ البدء',
  'End Date': 'تاريخ الانتهاء',
  'Estimated Value': 'القيمة التقديرية',
  'Actual Cost': 'التكلفة الفعلية',
  'Progress': 'التقدم',
  'Add Project': 'إضافة مشروع',
  'Quotation': 'عرض السعر',
  'Quotations': 'عروض الأسعار',
  'Quotation Number': 'رقم عرض السعر',
  'Valid Until': 'صالح حتى',
  'Add Quotation': 'إضافة عرض سعر',
  'Invoice': 'فاتورة',
  'Invoices': 'الفواتير',
  'Invoice Number': 'رقم الفاتورة',
  'Due Date': 'تاريخ الاستحقاق',
  'Amount': 'المبلغ',
  'Paid': 'مدفوع',
  'Outstanding': 'مستحق',
  'Add Invoice': 'إضافة فاتورة',
  'Expense': 'مصروف',
  'Expenses': 'المصروفات',
  'Expense Category': 'فئة المصروف',
  'Description': 'الوصف',
  'Date': 'التاريخ',
  'Add Expense': 'إضافة مصروف',
  'Payment': 'دفعة',
  'Payments': 'المدفوعات',
  'Incoming': 'واردة',
  'Outgoing': 'صادرة',
  'Payment Method': 'طريقة الدفع',
  'Reference': 'المرجع',
  'Record Payment': 'تسجيل دفعة',
  'VAT & Reports': 'الضريبة والتقارير',
  'Reports': 'التقارير',
  'VAT Summary': 'ملخص ضريبة القيمة المضافة',
  'Accounting Reports': 'التقارير المحاسبية',
  'Generate Report': 'إنشاء تقرير',
  'Team Access': 'صلاحيات الفريق',
  'Team Member': 'عضو الفريق',
  'Role': 'الدور',
  'Invite': 'دعوة',
  'Audit Log': 'سجل التدقيق',
  'Settings': 'الإعدادات',
  'Profile': 'الملف الشخصي',
  'Preferences': 'التفضيلات',
  'Theme': 'السمة',
  'Light': 'فاتح',
  'Dark': 'داكن',
  'Default Currency': 'العملة الافتراضية',
  'Fiscal Year Start': 'بداية السنة المالية',
  'VAT Filing Frequency': 'دورية تقديم ضريبة القيمة المضافة',
  'Subscription': 'الاشتراك',
  'Save Changes': 'حفظ التغييرات',
  'Actions': 'الإجراءات',
  'View': 'عرض',
  'Print': 'طباعة',
  'Download': 'تنزيل',
  'Refresh': 'تحديث',
  'Today': 'اليوم',
  'Week': 'الأسبوع',
  'Month': 'الشهر',
  'Year': 'السنة',
  'All Companies': 'جميع الشركات',
  'Search...': 'بحث...',
  'Search': 'بحث',
  'Clear': 'مسح',
  'Apply': 'تطبيق',
  'No data available': 'لا توجد بيانات',
  'No records found': 'لا توجد سجلات',
  'Are you sure?': 'هل أنت متأكد؟',
  'Success': 'نجح',
  'Error': 'خطأ',
  'Warning': 'تحذير',
  'Information': 'معلومات',
  'Required': 'مطلوب',
  'Optional': 'اختياري',
  'Save': 'حفظ',
  'Cancel': 'إلغاء',
  'Delete': 'حذف',
  'Edit': 'تعديل',
  'Details': 'التفاصيل',
  'Notes': 'ملاحظات',
  'Category': 'الفئة',
  'Customer Name': 'اسم العميل',
  'Company Name': 'اسم الشركة',
  'Contact Person': 'جهة الاتصال',
  'Email': 'البريد الإلكتروني',
  'Address': 'العنوان',
  'Total': 'الإجمالي',
  'Subtotal': 'المجموع الفرعي',
  'Tax': 'الضريبة',
  'Discount': 'الخصم',
  'Grand Total': 'الإجمالي الكلي'
};

const ORIGINAL_TEXT = new WeakMap();

function translateTextNode(node, locale) {
  if (!node || node.nodeType !== Node.TEXT_NODE) return;
  if (!ORIGINAL_TEXT.has(node)) ORIGINAL_TEXT.set(node, node.nodeValue);
  const original = ORIGINAL_TEXT.get(node);
  if (locale === 'ar') {
    let translated = original;
    Object.entries(AR_TEXT)
      .sort(([a], [b]) => b.length - a.length)
      .forEach(([key, value]) => {
        if (!key) return;
        if (key.length <= 3) {
          translated = translated.replace(new RegExp(`(^|[^\\p{L}\\p{N}_])${key}([^\\p{L}\\p{N}_]|$)`, 'gu'), (match) => match.replace(key, value));
        } else {
          translated = translated.split(key).join(value);
        }
      });
    node.nodeValue = translated;
  } else {
    node.nodeValue = original;
  }
}

function translateAttributes(locale) {
  if (!document) return;
  document.querySelectorAll('input[placeholder], [aria-label], [title]').forEach((el) => {
    ['placeholder', 'aria-label', 'title'].forEach((attr) => {
      const value = el.getAttribute(attr);
      if (!value) return;
      if (!el.dataset[`original${attr}`]) el.dataset[`original${attr}`] = value;
      const original = el.dataset[`original${attr}`];
      el.setAttribute(attr, locale === 'ar' && AR_TEXT[original] ? AR_TEXT[original] : original);
    });
  });
}

function translateDocument(locale) {
  if (typeof document === 'undefined') return;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => translateTextNode(node, locale));
  translateAttributes(locale);
}

let localeObserver = null;
function startLocaleObserver() {
  if (typeof document === 'undefined' || localeObserver) return;
  localeObserver = new MutationObserver((records) => {
    const locale = document.documentElement.getAttribute('lang') === 'ar' ? 'ar' : 'en';
    if (locale !== 'ar') return;
    records.forEach((record) => {
      record.addedNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) translateTextNode(node, 'ar');
        if (node.nodeType === Node.ELEMENT_NODE) {
          const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) translateTextNode(walker.currentNode, 'ar');
          translateAttributes('ar');
        }
      });
      if (record.type === 'characterData') translateTextNode(record.target, 'ar');
    });
  });
  localeObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
}

export function applyLocaleDirection(locale = 'en') {
  const normalized = locale === 'ar' ? 'ar' : 'en';
  const dir = normalized === 'ar' ? 'rtl' : 'ltr';

  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('lang', normalized);
    document.documentElement.setAttribute('dir', dir);
    try {
      window.localStorage.setItem('skygatex_locale', normalized);
    } catch {}
    translateDocument(normalized);
    startLocaleObserver();
  }

  return { locale: normalized, dir, strings: DICT[normalized] };
}

export function getLocaleStrings(locale = 'en') {
  return locale === 'ar' ? DICT.ar : DICT.en;
}

export function convertWithManualFx(amount, rateFromAed = 1) {
  const amt = Number(amount);
  const rate = Number(rateFromAed);
  if (!Number.isFinite(amt) || !Number.isFinite(rate) || rate <= 0) {
    return 0;
  }
  return amt * rate;
}