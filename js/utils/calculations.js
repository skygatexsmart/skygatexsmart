function toFiniteNumber(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

export function safeDivide(numerator, denominator) {
  const num = toFiniteNumber(numerator);
  const den = toFiniteNumber(denominator);
  if (den === 0) {
    return 0;
  }
  return num / den;
}

export function calculateNetProfit(revenue, expenses) {
  return toFiniteNumber(revenue) - toFiniteNumber(expenses);
}

export function calculateMarginPercent(profit, revenue) {
  return safeDivide(profit, revenue) * 100;
}

export function sumByField(records, field) {
  if (!Array.isArray(records)) return 0;
  return records.reduce((sum, item) => sum + toFiniteNumber(item?.[field]), 0);
}

export function calculateTotalProjectValue(contractValue, approvedVariations) {
  return toFiniteNumber(contractValue) + toFiniteNumber(approvedVariations);
}

export function calculateEstimatedProfit(totalProjectValue, estimatedCost) {
  return toFiniteNumber(totalProjectValue) - toFiniteNumber(estimatedCost);
}

export function calculateRealizedGrossProfit(recognizedRevenue, actualDirectCosts) {
  return toFiniteNumber(recognizedRevenue) - toFiniteNumber(actualDirectCosts);
}

export function calculateCostVariance(actualCost, estimatedCost) {
  return toFiniteNumber(actualCost) - toFiniteNumber(estimatedCost);
}

export function calculateOutstandingReceivables(invoicedAmount, collectedAmount) {
  return Math.max(0, toFiniteNumber(invoicedAmount) - toFiniteNumber(collectedAmount));
}

export function getVatRatePercent(taxCategory, defaultStandardRate = 5) {
  if (taxCategory === 'standard') return toFiniteNumber(defaultStandardRate);
  return 0;
}

export function calculateLineItemTotals(item, standardVatRate = 5) {
  const qty = Math.max(0, toFiniteNumber(item?.quantity));
  const unitPrice = Math.max(0, toFiniteNumber(item?.unitPrice));
  const gross = qty * unitPrice;
  const discount = Math.min(gross, Math.max(0, toFiniteNumber(item?.discount)));
  const taxableAmount = Math.max(0, gross - discount);
  const vatRate = getVatRatePercent(item?.taxCategory || 'standard', standardVatRate);
  const vatAmount = taxableAmount * (vatRate / 100);
  const lineTotal = taxableAmount + vatAmount;
  return { gross, discount, taxableAmount, vatRate, vatAmount, lineTotal };
}

export function calculateDocumentTotals(items, documentDiscount = 0, standardVatRate = 5) {
  const safeItems = Array.isArray(items) ? items : [];
  let subtotal = 0;
  let lineDiscounts = 0;
  let baseTaxable = 0;
  let baseVat = 0;

  safeItems.forEach((item) => {
    const calc = calculateLineItemTotals(item, standardVatRate);
    subtotal += calc.gross;
    lineDiscounts += calc.discount;
    baseTaxable += calc.taxableAmount;
    baseVat += calc.vatAmount;
  });

  const extraDiscount = Math.min(baseTaxable, Math.max(0, toFiniteNumber(documentDiscount)));
  const totalDiscount = lineDiscounts + extraDiscount;
  const taxableAmount = Math.max(0, baseTaxable - extraDiscount);
  const ratio = baseTaxable > 0 ? taxableAmount / baseTaxable : 0;
  const vatAmount = baseVat * ratio;
  const grandTotal = taxableAmount + vatAmount;

  return { subtotal, discountAmount: totalDiscount, taxableAmount, vatAmount, grandTotal };
}