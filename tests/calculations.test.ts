import { describe, expect, it } from 'vitest';
import {
  calculateDiscountAmount,
  calculateInvoiceTotals,
  calculateItemTotal,
} from '@/lib/calculations';
import type { InvoiceItem } from '@/types/invoice.types';

function makeItem(
  id: string,
  quantity: number,
  unitPrice: number,
): InvoiceItem {
  return {
    id,
    name: `Dịch vụ ${id}`,
    description: '',
    quantity,
    unit: 'Gói',
    unitPrice,
  };
}

describe('calculateItemTotal', () => {
  it('computes single service line total', () => {
    expect(calculateItemTotal(2, 1_500_000)).toBe(3_000_000);
  });

  it('clamps negative quantity or unitPrice to 0', () => {
    expect(calculateItemTotal(-2, 500_000)).toBe(0);
    expect(calculateItemTotal(2, -500_000)).toBe(0);
  });
});

describe('calculateDiscountAmount', () => {
  it('computes percentage discount rounded to VND', () => {
    expect(
      calculateDiscountAmount(3_000_000, { type: 'percent', value: 10 }),
    ).toBe(300_000);
  });

  it('clamps percentage above 100% to subtotal', () => {
    expect(
      calculateDiscountAmount(2_000_000, { type: 'percent', value: 150 }),
    ).toBe(2_000_000);
  });

  it('clamps fixed VND discount to subtotal', () => {
    expect(
      calculateDiscountAmount(1_000_000, { type: 'amount', value: 1_500_000 }),
    ).toBe(1_000_000);
  });
});

describe('calculateInvoiceTotals', () => {
  const items = [makeItem('1', 1, 3_500_000), makeItem('2', 2, 500_000)];

  it('sums multiple services and marks unpaid when paidAmount = 0', () => {
    const totals = calculateInvoiceTotals(
      items,
      { type: 'amount', value: 0 },
      0,
      0,
    );
    expect(totals.subtotal).toBe(4_500_000);
    expect(totals.discountAmount).toBe(0);
    expect(totals.grandTotal).toBe(4_500_000);
    expect(totals.paidAmount).toBe(0);
    expect(totals.remainingAmount).toBe(4_500_000);
    expect(totals.paymentStatus).toBe('unpaid');
    expect(totals.isOverpaid).toBe(false);
  });

  it('handles percentage discount + deposit + additionalPayment as partial', () => {
    const totals = calculateInvoiceTotals(
      items,
      { type: 'percent', value: 10 },
      1_000_000,
      500_000,
    );
    expect(totals.subtotal).toBe(4_500_000);
    expect(totals.discountAmount).toBe(450_000);
    expect(totals.grandTotal).toBe(4_050_000);
    expect(totals.paidAmount).toBe(1_500_000);
    expect(totals.remainingAmount).toBe(2_550_000);
    expect(totals.paymentStatus).toBe('partial');
    expect(totals.isOverpaid).toBe(false);
  });

  it('marks paid when deposit + additional equals grandTotal', () => {
    const totals = calculateInvoiceTotals(
      items,
      { type: 'amount', value: 500_000 },
      2_000_000,
      2_000_000,
    );
    expect(totals.grandTotal).toBe(4_000_000);
    expect(totals.paidAmount).toBe(4_000_000);
    expect(totals.remainingAmount).toBe(0);
    expect(totals.paymentStatus).toBe('paid');
    expect(totals.isOverpaid).toBe(false);
  });

  it('flags overpayment and clamps remainingAmount to 0', () => {
    const totals = calculateInvoiceTotals(
      [makeItem('1', 1, 1_000_000)],
      { type: 'amount', value: 0 },
      800_000,
      500_000,
    );
    expect(totals.isOverpaid).toBe(true);
    expect(totals.remainingAmount).toBe(0);
  });
});
