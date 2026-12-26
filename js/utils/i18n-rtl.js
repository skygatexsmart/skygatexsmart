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

export function applyLocaleDirection(locale = 'en') {
  const normalized = locale === 'ar' ? 'ar' : 'en';
  const dir = normalized === 'ar' ? 'rtl' : 'ltr';

  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('lang', normalized);
    document.documentElement.setAttribute('dir', dir);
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