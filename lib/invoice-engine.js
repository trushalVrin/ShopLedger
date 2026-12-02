'use strict';

const GST_RATES = new Set([5, 12, 18]);

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function calculateInvoice({ items, coupon = null }) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new TypeError('Invoice must contain at least one item.');
  }

  const normalized = items.map((item, index) => {
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);
    const gstRate = Number(item.gstRate);
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new TypeError(`Item ${index + 1}: quantity must be a positive integer.`);
    }
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new TypeError(`Item ${index + 1}: unit price must be a non-negative number.`);
    }
    if (!GST_RATES.has(gstRate)) {
      throw new TypeError(`Item ${index + 1}: GST rate must be 5%, 12%, or 18%.`);
    }
    return { ...item, quantity, unitPrice: roundMoney(unitPrice), gstRate, lineSubtotal: roundMoney(quantity * unitPrice) };
  });

  const subtotal = roundMoney(normalized.reduce((sum, item) => sum + item.lineSubtotal, 0));
  let discount = 0;
  if (coupon) {
    if (coupon.code !== 'SAVE10') throw new TypeError('Unsupported coupon code.');
    const percent = Number(coupon.percent ?? 10);
    const cap = Number(coupon.cap ?? 150);
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) throw new TypeError('Coupon percent must be between 0 and 100.');
    if (!Number.isFinite(cap) || cap < 0) throw new TypeError('Coupon cap must be a non-negative number.');
    discount = roundMoney(Math.min(subtotal * percent / 100, cap));
  }

  let allocatedDiscount = 0;
  const lines = normalized.map((item, index) => {
    const lineDiscount = index === normalized.length - 1
      ? roundMoney(discount - allocatedDiscount)
      : roundMoney(subtotal === 0 ? 0 : discount * item.lineSubtotal / subtotal);
    allocatedDiscount = roundMoney(allocatedDiscount + lineDiscount);
    const taxableValue = roundMoney(item.lineSubtotal - lineDiscount);
    const gstAmount = roundMoney(taxableValue * item.gstRate / 100);
    return {
      sku: item.sku ?? '',
      description: item.description ?? 'Item',
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      gstRate: item.gstRate,
      lineSubtotal: item.lineSubtotal,
      discount: lineDiscount,
      taxableValue,
      gstAmount,
      total: roundMoney(taxableValue + gstAmount),
    };
  });

  const gstTotal = roundMoney(lines.reduce((sum, line) => sum + line.gstAmount, 0));
  const taxableSubtotal = roundMoney(lines.reduce((sum, line) => sum + line.taxableValue, 0));
  return {
    currency: 'INR',
    subtotal,
    discount,
    taxableSubtotal,
    gstByRate: [...new Set(lines.map((line) => line.gstRate))].sort((a, b) => a - b)
      .map((rate) => ({ rate, taxableValue: roundMoney(lines.filter((line) => line.gstRate === rate).reduce((sum, line) => sum + line.taxableValue, 0)), amount: roundMoney(lines.filter((line) => line.gstRate === rate).reduce((sum, line) => sum + line.gstAmount, 0)) })),
    gstTotal,
    total: roundMoney(taxableSubtotal + gstTotal),
    lines,
  };
}

module.exports = { calculateInvoice, roundMoney };
