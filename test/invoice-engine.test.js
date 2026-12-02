'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateInvoice } = require('../lib/invoice-engine');

test('RECONSTRUCTION EXPECTATION: calculates GST at each line item rate', () => {
  const invoice = calculateInvoice({ items: [
    { sku: 'FOOD-5', description: 'Staple', quantity: 2, unitPrice: 100, gstRate: 5 },
    { sku: 'FOOD-12', description: 'Pantry', quantity: 1, unitPrice: 200, gstRate: 12 },
    { sku: 'HOME-18', description: 'Household', quantity: 1, unitPrice: 100, gstRate: 18 },
  ] });
  assert.equal(invoice.subtotal, 500);
  assert.equal(invoice.gstTotal, 52);
  assert.equal(invoice.total, 552);
  assert.deepEqual(invoice.gstByRate.map(({ rate, amount }) => [rate, amount]), [[5, 10], [12, 24], [18, 18]]);
});

test('RECONSTRUCTION EXPECTATION: applies SAVE10 before tax and respects the ₹150 cap', () => {
  const invoice = calculateInvoice({
    items: [{ sku: 'A', description: 'Basket', quantity: 1, unitPrice: 2240, gstRate: 5 }],
    coupon: { code: 'SAVE10' },
  });
  assert.equal(invoice.discount, 150);
  assert.equal(invoice.taxableSubtotal, 2090);
  assert.equal(invoice.gstTotal, 104.5);
  assert.equal(invoice.total, 2194.5);
});

test('RECONSTRUCTION EXPECTATION: allocates a coupon discount proportionally across tax rates', () => {
  const invoice = calculateInvoice({
    items: [
      { description: 'A', quantity: 1, unitPrice: 500, gstRate: 5 },
      { description: 'B', quantity: 1, unitPrice: 500, gstRate: 18 },
    ],
    coupon: { code: 'SAVE10' },
  });
  assert.deepEqual(invoice.lines.map((line) => line.discount), [50, 50]);
  assert.equal(invoice.gstTotal, 103.5);
  assert.equal(invoice.total, 1003.5);
});

test('rejects invalid quantity, unknown coupon, and unsupported tax rates', () => {
  assert.throws(() => calculateInvoice({ items: [{ quantity: 0, unitPrice: 1, gstRate: 5 }] }), /quantity/);
  assert.throws(() => calculateInvoice({ items: [{ quantity: 1, unitPrice: 1, gstRate: 28 }] }), /GST rate/);
  assert.throws(() => calculateInvoice({ items: [{ quantity: 1, unitPrice: 1, gstRate: 5 }], coupon: { code: 'NOPE' } }), /Unsupported coupon/);
});

test('rejects empty invoices', () => {
  assert.throws(() => calculateInvoice({ items: [] }), /at least one item/);
});
