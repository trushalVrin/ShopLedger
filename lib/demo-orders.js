'use strict';

// Facts and issue examples below are transcribed from the workshop presentation.
// Values not supplied there are intentionally not invented as checkout records.
const auditExamples = [
  { id: 1001, coupon: null, status: 'Mismatch', note: 'Invoice applies 18% to items that include 5% or 12% GST.' },
  { id: 1002, customer: 'Anil Kulkarni', coupon: 'SAVE10', status: 'Mismatch', checkoutTotal: 963.90, checkoutGst: 45.90, invoiceTotal: 1083.24, invoiceGst: 183.60, note: 'Invoice total and GST do not match checkout.' },
  { id: 1004, coupon: 'SAVE10', status: 'Mismatch', subtotal: 2240, note: 'The coupon discount exceeds its ₹150 cap.' },
  { id: 1007, coupon: null, status: 'Mismatch', note: 'Invoice applies 18% to items that include 5% or 12% GST.' },
  { id: 1008, coupon: null, status: 'Matched', note: 'All items use 18% GST and invoice matches checkout.' },
];

module.exports = { auditExamples };
