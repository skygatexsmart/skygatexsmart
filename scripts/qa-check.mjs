import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  safeDivide,
  calculateMarginPercent,
  calculateTotalProjectValue,
  calculateEstimatedProfit,
  calculateRealizedGrossProfit,
  calculateCostVariance,
  calculateOutstandingReceivables,
  calculateDocumentTotals
} from '../js/utils/calculations.js';
import { escapeHtml, sanitizeCsvCell } from '../js/utils/sanitize.js';
import { exportRowsToCsv } from '../js/utils/export.js';
import { applyLocaleDirection, convertWithManualFx } from '../js/utils/i18n-rtl.js';

const root = process.cwd();

// 1. Verify Rollup inputs in vite.config.js match existing files
const viteConfig = fs.readFileSync(path.join(root, 'vite.config.js'), 'utf8');
const inputMatches = [...viteConfig.matchAll(/resolve\(__dirname,\s*'([^']+)'\)/g)];
assert.ok(inputMatches.length >= 15, 'Expected all HTML entry points in vite.config.js');
for (const [, relPath] of inputMatches) {
  const fullPath = path.join(root, relPath);
  assert.ok(fs.existsSync(fullPath), `Missing Vite input file: ${relPath}`);
}

// 2. Zero-denominator & non-finite financial invariants
assert.equal(safeDivide(100, 0), 0);
assert.equal(safeDivide(Number.NaN, 50), 0);
assert.equal(calculateMarginPercent(0, 0), 0);
assert.equal(calculateTotalProjectValue(480000, 45000), 525000);
assert.equal(calculateEstimatedProfit(525000, 350000), 175000);
assert.equal(calculateRealizedGrossProfit(390000, 312000), 78000);
assert.equal(calculateCostVariance(298000, 240000), 58000);
assert.equal(calculateOutstandingReceivables(100, 250), 0);

// 3. Document totals & VAT edge cases
const zeroDoc = calculateDocumentTotals([], 0, 5);
assert.equal(zeroDoc.grandTotal, 0);
assert.equal(zeroDoc.vatAmount, 0);

const vatDoc = calculateDocumentTotals(
  [{ description: 'Scope', quantity: 2, unitPrice: 1000, discount: 200, taxCategory: 'standard' }],
  0,
  5
);
assert.equal(vatDoc.subtotal, 2000);
assert.equal(vatDoc.taxableAmount, 1800);
assert.equal(vatDoc.vatAmount, 90);
assert.equal(vatDoc.grandTotal, 1890);

// 4. XSS, CSV formula-injection, and i18n/FX guards
assert.equal(
  escapeHtml('<script>alert("x")</script>'),
  '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'
);
assert.equal(sanitizeCsvCell('=SUM(A1:A5)'), `"'=SUM(A1:A5)"`);
assert.equal(sanitizeCsvCell('+cmd|calc'), `'+cmd|calc`.replace(/^/, '"').replace(/$/, '"'));

const csv = exportRowsToCsv('test.csv', [{ note: '=1+1', clean: 'AED 500' }]);
assert.ok(csv.includes(`"'=1+1"`), 'CSV export must neutralize formula injection');

assert.equal(applyLocaleDirection('ar').dir, 'rtl');
assert.equal(applyLocaleDirection('en').dir, 'ltr');
assert.equal(convertWithManualFx(100, 0), 0);
assert.equal(convertWithManualFx(100, 0.272294), 27.2294);

// 5. Ensure no window.prompt remains in js/modules
const modulesDir = path.join(root, 'js', 'modules');
if (fs.existsSync(modulesDir)) {
  for (const file of fs.readdirSync(modulesDir).filter((f) => f.endsWith('.js'))) {
    const content = fs.readFileSync(path.join(modulesDir, file), 'utf8');
    assert.ok(!content.includes('window.prompt'), `Found window.prompt in js/modules/${file}`);
  }
}

console.log(`Stage 21 QA passed: ${inputMatches.length} Vite entry points and all invariants verified.`);