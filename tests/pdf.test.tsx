import path from 'node:path';
import { renderToBuffer } from '@react-pdf/renderer';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, it } from 'vitest';
import { buildInvoicePdfDocument } from '@/components/invoice/InvoicePDF';
import { generateVietQRDataUrl } from '@/lib/vietqr';
import type { Invoice } from '@/types/invoice.types';

async function extractPdfMetadataAndText(buffer: Buffer): Promise<{
  numPages: number;
  pageWidths: number[];
  pageHeights: number[];
  fullText: string;
}> {
  const data = new Uint8Array(buffer);
  const doc = await pdfjsLib.getDocument({
    data,
    useWorkerFetch: false,
    verbosity: 0,
  }).promise;

  const pageWidths: number[] = [];
  const pageHeights: number[] = [];
  const pageTexts: string[] = [];

  for (let i = 1; i <= doc.numPages; i += 1) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    pageWidths.push(Number(viewport.width.toFixed(2)));
    pageHeights.push(Number(viewport.height.toFixed(2)));

    const textContent = await page.getTextContent();
    const strings = textContent.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    pageTexts.push(strings.join(' '));
  }

  await doc.destroy();

  return {
    numPages: pageWidths.length,
    pageWidths,
    pageHeights,
    fullText: pageTexts.join('\n'),
  };
}

function createSampleInvoice(itemCount = 2): Invoice {
  const items = Array.from({ length: itemCount }, (_, idx) => ({
    id: `item-${idx + 1}`,
    name:
      idx === 0
        ? 'Gói Photobooth Wedding Cao Cấp'
        : `Dịch vụ chụp và in ảnh mở rộng #${idx + 1}`,
    description: idx === 0 ? 'Thiết kế khung ảnh riêng theo chủ đề tiệc cưới' : '',
    quantity: idx === 0 ? 1 : 2,
    unit: 'Gói',
    unitPrice: idx === 0 ? 3_500_000 : 500_000,
  }));

  return {
    id: 'test-inv-1',
    invoiceNumber: 'LS-20261205-001',
    issueDate: '2026-12-05',
    dueDate: '2026-12-10',
    customer: {
      name: 'Nguyễn Trần Minh Anh',
      phone: '0909123456',
      address: 'Phường 1, TP. Cao Lãnh, Đồng Tháp',
      email: 'minhanh@example.com',
    },
    event: {
      eventName: 'Lễ Cưới Minh Anh & Quốc Bảo',
      eventDate: '2026-12-12',
      venue: 'Nhà hàng Sông Trà, Cao Lãnh',
      startTime: '17:30',
      endTime: '21:30',
    },
    items,
    discount: { type: 'amount', value: 300_000 },
    deposit: 1_000_000,
    additionalPayment: 500_000,
    notes: 'Thanh toán phần còn lại ngay khi kết thúc sự kiện.',
    showPaymentQR: true,
    createdAt: '2026-12-05T00:00:00.000Z',
    updatedAt: '2026-12-05T00:00:00.000Z',
  };
}

describe('InvoicePDF real PDF output verification', () => {
  const logoPath = path.join(process.cwd(), 'public', 'images', 'logo.png');

  it('renders exact A5 Landscape PDF with intact Vietnamese text, brand & bank info, and no signature block', async () => {
    const invoice = createSampleInvoice(2);
    const qrDataUrl = await generateVietQRDataUrl(2_700_000, invoice.invoiceNumber);

    const buffer = await renderToBuffer(
      buildInvoicePdfDocument({ invoice, qrDataUrl, logoSrc: logoPath }),
    );

    expect(buffer.length).toBeGreaterThan(10_000);
    const parsed = await extractPdfMetadataAndText(buffer);

    expect(parsed.numPages).toBe(1);
    // Exact A5 Landscape: 595.28pt x 419.53pt (210mm x 148mm)
    expect(parsed.pageWidths[0]).toBeCloseTo(595.28, 0);
    expect(parsed.pageHeights[0]).toBeCloseTo(419.53, 0);

    // Brand & Bank details
    expect(parsed.fullText).toContain('Le Souvenir Photobooth');
    expect(parsed.fullText).toContain('Cao Lãnh, Đồng Tháp');
    expect(parsed.fullText).toContain('Vietcombank');
    expect(parsed.fullText).toContain('LE TAM NHU');
    expect(parsed.fullText).toContain('1039758616');

    // Vietnamese text & customer details preserved
    expect(parsed.fullText).toContain('HÓA ĐƠN THANH TOÁN');
    expect(parsed.fullText).toContain('Nguyễn Trần Minh Anh');
    expect(parsed.fullText).toContain('Gói Photobooth Wedding Cao Cấp');
    expect(parsed.fullText).toContain('2.700.000 đ');
    expect(parsed.fullText).toContain(
      'Cảm ơn quý khách đã tin tưởng và lựa chọn Le Souvenir Photobooth!',
    );

    // Prohibited elements absent
    expect(parsed.fullText).not.toContain('Chữ ký');
    expect(parsed.fullText).not.toContain('Con dấu');
  });

  it('omits empty event section & optional customer fields and renders ĐÃ THANH TOÁN when paid in full', async () => {
    const invoice = createSampleInvoice(1);
    invoice.customer.phone = '';
    invoice.customer.address = '';
    invoice.customer.email = '';
    invoice.dueDate = '';
    invoice.event = {
      eventName: '',
      eventDate: '',
      venue: '',
      startTime: '',
      endTime: '',
    };
    invoice.discount = { type: 'amount', value: 0 };
    invoice.deposit = 3_500_000;
    invoice.additionalPayment = 0;

    const buffer = await renderToBuffer(
      buildInvoicePdfDocument({ invoice, qrDataUrl: null, logoSrc: logoPath }),
    );
    const parsed = await extractPdfMetadataAndText(buffer);

    expect(parsed.numPages).toBe(1);
    expect(parsed.fullText).toContain('ĐÃ THANH TOÁN');
    expect(parsed.fullText).not.toContain('Thông tin sự kiện');
    expect(parsed.fullText).not.toContain('Hạn thanh toán');
    expect(parsed.fullText).not.toContain('SĐT:');
  });

  it('paginates cleanly across multiple A5 Landscape pages for 18 service items', async () => {
    const invoice = createSampleInvoice(18);
    const buffer = await renderToBuffer(
      buildInvoicePdfDocument({ invoice, qrDataUrl: null, logoSrc: logoPath }),
    );

    const parsed = await extractPdfMetadataAndText(buffer);

    expect(parsed.numPages).toBeGreaterThan(1);
    for (let i = 0; i < parsed.numPages; i += 1) {
      expect(parsed.pageWidths[i]).toBeCloseTo(595.28, 0);
      expect(parsed.pageHeights[i]).toBeCloseTo(419.53, 0);
    }
    expect(parsed.fullText).toContain(`Trang 1 / ${parsed.numPages}`);
    expect(parsed.fullText).toContain(
      `Trang ${parsed.numPages} / ${parsed.numPages}`,
    );
  });
});
