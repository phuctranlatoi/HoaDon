import type {
  Discount,
  InvoiceItem,
  InvoiceTotals,
  PaymentStatus,
} from '@/types/invoice.types';

function toSafeNumber(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return value;
}

/**
 * Calculate a single service line total rounded to integer VND.
 */
export function calculateItemTotal(quantity: number, unitPrice: number): number {
  const safeQty = Math.max(0, toSafeNumber(quantity));
  const safePrice = Math.max(0, toSafeNumber(unitPrice));
  return Math.round(safeQty * safePrice);
}

/**
 * Calculate discount amount in integer VND, clamped to [0, subtotal].
 */
export function calculateDiscountAmount(subtotal: number, discount: Discount): number {
  const safeSubtotal = Math.max(0, Math.round(toSafeNumber(subtotal)));
  const rawValue = Math.max(0, toSafeNumber(discount.value));

  if (safeSubtotal === 0 || rawValue === 0) {
    return 0;
  }

  const computed =
    discount.type === 'percent'
      ? Math.round((safeSubtotal * Math.min(rawValue, 100)) / 100)
      : Math.round(rawValue);

  return Math.min(safeSubtotal, Math.max(0, computed));
}

/**
 * Single source of truth for invoice totals and payment status across
 * Form, Preview, and PDF generation.
 */
export function calculateInvoiceTotals(
  items: readonly InvoiceItem[],
  discount: Discount,
  deposit: number,
  additionalPayment: number,
): InvoiceTotals {
  const subtotal = items.reduce(
    (sum, item) => sum + calculateItemTotal(item.quantity, item.unitPrice),
    0,
  );

  const discountAmount = calculateDiscountAmount(subtotal, discount);
  const grandTotal = Math.max(0, subtotal - discountAmount);

  const safeDeposit = Math.max(0, Math.round(toSafeNumber(deposit)));
  const safeAdditional = Math.max(0, Math.round(toSafeNumber(additionalPayment)));
  const paidAmount = safeDeposit + safeAdditional;

  const isOverpaid = paidAmount > grandTotal;
  const remainingAmount = Math.max(0, grandTotal - paidAmount);

  let paymentStatus: PaymentStatus = 'unpaid';
  if (paidAmount <= 0 || grandTotal === 0) {
    paymentStatus = grandTotal === 0 && paidAmount > 0 ? 'paid' : 'unpaid';
  } else if (remainingAmount === 0) {
    paymentStatus = 'paid';
  } else {
    paymentStatus = 'partial';
  }

  return {
    subtotal,
    discountAmount,
    grandTotal,
    paidAmount,
    remainingAmount,
    isOverpaid,
    paymentStatus,
  };
}
