import { describe, expect, it } from 'vitest';
import { formatNumberVN, formatVND, parseNumericInput } from '@/lib/currency';
import { formatDateCompact, formatDateVN } from '@/lib/date';
import { generateNextInvoiceNumber } from '@/lib/invoice-number';
import { buildInvoiceFileName } from '@/lib/pdf';
import { buildVietQRPayload, crc16CCITT } from '@/lib/vietqr';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('currency helpers', () => {
  it('formats VND amounts cleanly without decimals', () => {
    expect(formatVND(500000)).toBe('500.000 đ');
    expect(formatVND(1500000)).toBe('1.500.000 đ');
    expect(formatNumberVN(3500000)).toBe('3.500.000');
  });

  it('parses formatted numeric strings', () => {
    expect(parseNumericInput('1.500.000')).toBe(1500000);
    expect(parseNumericInput('12,5', true)).toBe(12.5);
  });
});

describe('date & filename helpers', () => {
  it('formats YYYY-MM-DD to DD/MM/YYYY and compact YYYYMMDD', () => {
    expect(formatDateVN('2026-12-05')).toBe('05/12/2026');
    expect(formatDateCompact('2026-12-05')).toBe('20261205');
  });

  it('builds sanitized PDF filenames', () => {
    expect(
      buildInvoiceFileName('LS-20261205-001', 'Nguyễn Văn A'),
    ).toBe('LeSouvenir_LS-20261205-001_NguyenVanA.pdf');
    expect(
      buildInvoiceFileName('LS-20261205-002', 'Đoàn Thị Bích Ngọc / Công ty'),
    ).toBe('LeSouvenir_LS-20261205-002_DoanThiBichNgocCongTy.pdf');
  });
});

describe('invoice number daily counter', () => {
  it('increments sequence per day and persists in storage', () => {
    const storage = createMemoryStorage();
    expect(generateNextInvoiceNumber('2026-12-05', storage)).toBe(
      'LS-20261205-001',
    );
    expect(generateNextInvoiceNumber('2026-12-05', storage)).toBe(
      'LS-20261205-002',
    );
    expect(generateNextInvoiceNumber('2026-12-06', storage)).toBe(
      'LS-20261206-001',
    );
  });
});

describe('VietQR EMVCo payload', () => {
  it('generates valid VietQR payload with matching CRC16 checksum', () => {
    const payload = buildVietQRPayload({
      bankBin: '970436',
      accountNumber: '1039758616',
      amount: 1500000,
      description: 'LS-20261205-001',
    });

    expect(payload).not.toBeNull();
    expect(payload!.startsWith('000201010212')).toBe(true);
    expect(payload).toContain('970436');
    expect(payload).toContain('1039758616');
    expect(payload).toContain('1500000');
    expect(payload).toContain('LS-20261205-001');

    const body = payload!.slice(0, -4);
    const crc = payload!.slice(-4);
    expect(crc16CCITT(body)).toBe(crc);
  });

  it('returns null when amount <= 0', () => {
    expect(
      buildVietQRPayload({
        bankBin: '970436',
        accountNumber: '1039758616',
        amount: 0,
        description: 'LS-20261205-001',
      }),
    ).toBeNull();
  });
});
