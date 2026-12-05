import { describe, expect, it } from 'vitest';
import { validateInvoice } from '@/schemas/invoice.schema';
import type { Invoice } from '@/types/invoice.types';

function makeValidInvoice(): Invoice {
  return {
    id: 'inv-1',
    invoiceNumber: 'LS-20261205-001',
    issueDate: '2026-12-05',
    dueDate: '2026-12-10',
    customer: {
      name: 'Nguyễn Văn A',
      phone: '0901234567',
      address: 'Cao Lãnh, Đồng Tháp',
      email: 'nguyenvana@example.com',
    },
    event: {
      eventName: 'Wedding',
      eventDate: '2026-12-12',
      venue: 'Trung tâm Hội nghị Đồng Tháp',
      startTime: '17:00',
      endTime: '21:00',
    },
    items: [
      {
        id: 'item-1',
        name: 'Gói Photobooth Wedding',
        description: 'In ảnh không giới hạn 4 giờ',
        quantity: 1,
        unit: 'Gói',
        unitPrice: 3_500_000,
      },
    ],
    discount: { type: 'amount', value: 0 },
    deposit: 1_000_000,
    additionalPayment: 0,
    notes: '',
    showPaymentQR: true,
    createdAt: '2026-12-05T00:00:00.000Z',
    updatedAt: '2026-12-05T00:00:00.000Z',
  };
}

describe('invoiceSchema validation', () => {
  it('accepts a complete valid invoice', () => {
    const res = validateInvoice(makeValidInvoice());
    expect(res.isValid).toBe(true);
    expect(res.messages).toHaveLength(0);
  });

  it('rejects empty customer name', () => {
    const inv = makeValidInvoice();
    inv.customer.name = '   ';
    const res = validateInvoice(inv);
    expect(res.isValid).toBe(false);
    expect(res.fieldErrors['customer.name']).toBeDefined();
  });

  it('rejects invalid email when provided, allows empty email', () => {
    const inv = makeValidInvoice();
    inv.customer.email = 'not-an-email';
    expect(validateInvoice(inv).isValid).toBe(false);

    inv.customer.email = '';
    expect(validateInvoice(inv).isValid).toBe(true);
  });

  it('requires at least one service item with non-empty name, qty > 0, unitPrice >= 0', () => {
    const emptyItems = makeValidInvoice();
    emptyItems.items = [];
    expect(validateInvoice(emptyItems).isValid).toBe(false);

    const badQty = makeValidInvoice();
    badQty.items[0]!.quantity = 0;
    expect(validateInvoice(badQty).isValid).toBe(false);

    const badPrice = makeValidInvoice();
    badPrice.items[0]!.unitPrice = -100;
    expect(validateInvoice(badPrice).isValid).toBe(false);
  });

  it('rejects percent discount > 100 or amount discount > subtotal', () => {
    const overPct = makeValidInvoice();
    overPct.discount = { type: 'percent', value: 105 };
    expect(validateInvoice(overPct).isValid).toBe(false);

    const overAmount = makeValidInvoice();
    overAmount.discount = { type: 'amount', value: 5_000_000 };
    expect(validateInvoice(overAmount).isValid).toBe(false);
  });

  it('rejects payment exceeding grand total', () => {
    const inv = makeValidInvoice();
    inv.deposit = 2_000_000;
    inv.additionalPayment = 2_000_000;
    const res = validateInvoice(inv);
    expect(res.isValid).toBe(false);
    expect(res.fieldErrors.additionalPayment).toBeDefined();
  });

  it('rejects dueDate earlier than issueDate', () => {
    const inv = makeValidInvoice();
    inv.dueDate = '2026-12-01';
    const res = validateInvoice(inv);
    expect(res.isValid).toBe(false);
    expect(res.fieldErrors.dueDate).toBeDefined();
  });

  it('rejects event endTime earlier than or equal to startTime', () => {
    const inv = makeValidInvoice();
    inv.event.startTime = '19:00';
    inv.event.endTime = '18:00';
    const res = validateInvoice(inv);
    expect(res.isValid).toBe(false);
    expect(res.fieldErrors['event.endTime']).toBeDefined();
  });
});
